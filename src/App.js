import { useState, useEffect, useCallback } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from './axios/api';
import UserForm from './components/UserForm';
import ConfirmDialog from './components/ConfirmDialog';
import Toast from './components/Toast';
import './App.css';

const COLORS = ['#7c6fff','#4ecdc4','#ffd166','#ff6b6b','#a8edea','#f9ca24','#f0932b','#6ab04c'];
const ROLES = ['admin', 'editor', 'user', 'viewer'];

function getColor(name) {
  let h = 0;
  for (const c of name) h = c.charCodeAt(0) + h * 31;
  return COLORS[Math.abs(h) % COLORS.length];
}

function initials(name) {
  return name.split(' ').map((p) => p[0] || '').join('').toUpperCase().slice(0, 2);
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, avgSalary: 0, filtered: 0 });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getUsers({
        search, role: filterRole, status: filterStatus,
        page, limit: 8, sortBy: 'createdAt', order: 'desc',
      });
      setUsers(res.data);
      setPagination(res.pagination);
      setStats({ ...res.stats, filtered: res.pagination.total });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, filterRole, filterStatus, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setPage(1); }, [search, filterRole, filterStatus]);

  const handleCreate = async (data) => {
    setActionLoading(true);
    try {
      await createUser(data);
      setFormOpen(false);
      setPage(1);
      await fetchUsers();
      showToast('Record created successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create record', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setActionLoading(true);
    try {
      await updateUser(editUser._id, data);
      setEditUser(null);
      setFormOpen(false);
      await fetchUsers();
      showToast('Record updated successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update record', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteUser(deleteId);
      setDeleteId(null);
      await fetchUsers();
      showToast('Record deleted', 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const openEdit = (user) => { setEditUser(user); setFormOpen(true); };
  const openCreate = () => { setEditUser(null); setFormOpen(true); };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-dot" />
          <h1>Mongo<span>CRUD</span></h1>
          <span className="badge">REST API</span>
        </div>
      </header>

      <div className="stats">
        <div className="stat-card">
          <div className="stat-label">Total records</div>
          <div className="stat-value accent">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active users</div>
          <div className="stat-value teal">{stats.active}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg salary</div>
          <div className="stat-value warn">${stats.avgSalary.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Filtered</div>
          <div className="stat-value">{stats.filtered}</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input type="text" className="search-input"
            placeholder="Search name, email, department..."
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button className="btn btn-primary" onClick={openCreate}>
          <svg width="14" height="14" viewBox="0 0 16 16">
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          New Record
        </button>
      </div>

      <div className="table-wrap">
        {error && <div className="error-banner">{error} <button onClick={fetchUsers}>Retry</button></div>}
        <table>
          <thead>
            <tr>
              <th>User</th><th>Role</th>
              <th className="hide-sm">Department</th>
              <th>Status</th>
              <th className="hide-sm">Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="skeleton-row">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j}><div className="skeleton" /></td>
                  ))}
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr><td colSpan={6}>
                <div className="empty">
                  <div className="empty-icon">◯</div>
                  <div>No records found</div>
                </div>
              </td></tr>
            ) : (
              users.map((user) => {
                const color = getColor(user.name);
                return (
                  <tr key={user._id}>
                    <td>
                      <div className="name-cell">
                        <div className="avatar" style={{ background: color + '22', color }}>
                          {initials(user.name)}
                        </div>
                        <div>
                          <div className="name-text">{user.name}</div>
                          <div className="email-text">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`role-badge role-${user.role}`}>{user.role}</span></td>
                    <td className="hide-sm muted">{user.department}</td>
                    <td>
                      <span className="status-dot">
                        <span className={`dot ${user.active ? 'active' : 'inactive'}`} />
                        {user.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="hide-sm mono">${Number(user.salary).toLocaleString()}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(user)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(user._id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <div className="pagination">
          <span className="muted">
            Showing {users.length ? (page - 1) * 8 + 1 : 0}–{Math.min(page * 8, pagination.total)} of {pagination.total}
          </span>
          <div className="page-btns">
            {Array.from({ length: pagination.totalPages }, (_, i) => (
              <button key={i} className={`page-btn ${page === i + 1 ? 'active' : ''}`}
                onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
          </div>
        </div>
      </div>

      {formOpen && (
        <UserForm
          user={editUser}
          onSave={editUser ? handleUpdate : handleCreate}
          onClose={() => { setFormOpen(false); setEditUser(null); }}
          loading={actionLoading}
        />
      )}
      {deleteId && (
        <ConfirmDialog
          message="This action cannot be undone. The record will be permanently removed from the database."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={actionLoading}
        />
      )}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}