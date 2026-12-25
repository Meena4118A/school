import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp, DEMO_USERS } from '../context/AppContext.jsx';
import { SCHOOL } from '../data/seed.js';

export default function Login() {
  const { user, login } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState('admin');
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/app" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setError('Enter both username and password.');
    if (!login(role, form.username, form.password)) return setError(`Wrong username or password for the ${role} login.`);
    navigate('/app');
  };
  const demo = DEMO_USERS[role];

  return (
    <div className="login-page">
      <div className="card login-card">
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <i className="bi bi-mortarboard-fill feature-icon" />
            <h1 className="h4 mb-0">{SCHOOL.name}</h1>
            <p className="text-secondary mb-0">Sign in to the demo portal</p>
          </div>
          <div className="btn-group w-100 mb-3" role="group" aria-label="Login as">
            {Object.keys(DEMO_USERS).map((r) => (
              <button key={r} type="button" aria-pressed={role === r}
                className={`btn text-capitalize ${role === r ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => { setRole(r); setError(''); setForm({ username: '', password: '' }); }}>
                {r}
              </button>
            ))}
          </div>
          {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
          <form onSubmit={submit} noValidate>
            <label className="form-label" htmlFor="username">Username</label>
            <input id="username" className="form-control mb-3" autoComplete="off" value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} />
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-group mb-3">
              <input id="password" type={show ? 'text' : 'password'} className="form-control" autoComplete="off" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="btn btn-outline-secondary" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
                <i className={`bi bi-eye${show ? '-slash' : ''}`} />
              </button>
            </div>
            <button className="btn btn-primary w-100">Sign in</button>
          </form>
          <div className="alert alert-light border mt-3 mb-2 small d-flex justify-content-between align-items-center gap-2">
            <span>Demo: <code>{demo.username}</code> / <code>{demo.password}</code></span>
            <button className="btn btn-sm btn-accent" onClick={() => setForm({ username: demo.username, password: demo.password })}>Fill in</button>
          </div>
          <div className="text-center"><Link to="/">← Back to home</Link></div>
        </div>
      </div>
    </div>
  );
}
