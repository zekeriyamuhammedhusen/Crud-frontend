import { useState, useEffect } from 'react';

const ROLES = ['admin', 'editor', 'user', 'viewer'];
const DEPTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Product', 'HR'];
const EMPTY = { name: '', email: '', role: 'user', department: 'Engineering', salary: '', active: true, notes: '' };

export default function UserForm({ user, onSave, onClose, loading }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(user ? { ...user, salary: user.salary ?? '' } : EMPTY);
    setErrors({});
  }, [user]);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((err) => ({ ...err, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.salary !== '' && Number(form.salary) < 0) e.salary = 'Salary cannot be negative';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, salary: Number(form.salary) || 0 });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{user ? 'Edit Record' : 'New Record'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full name *</label>
              <input type="text" value={form.name} onChange={set('name')} placeholder="Jane Doe" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select value={form.role} onChange={set('role')}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select value={form.department} onChange={set('department')}>
                {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Salary ($)</label>
              <input type="number" value={form.salary} onChange={set('salary')} placeholder="75000" min="0" />
              {errors.salary && <span className="form-error">{errors.salary}</span>}
            </div>
            <div className="form-group" style={{ justifyContent: 'flex-end', paddingTop: '1.5rem' }}>
              <label className="toggle-label">
                <input type="checkbox" checked={form.active} onChange={set('active')} />
                <span className="toggle-track"><span className="toggle-thumb" /></span>
                <span>Active</span>
              </label>
            </div>
            <div className="form-group full">
              <label className="form-label">Notes</label>
              <textarea value={form.notes} onChange={set('notes')} rows={3} placeholder="Optional notes..." />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : user ? 'Save changes' : 'Create record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}