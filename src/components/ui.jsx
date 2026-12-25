import { isoDate, FEE_TERMS, termFee } from '../data/seed.js';

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const money = (n) => `₹${n.toLocaleString('en-IN')}`;
export const grade = (pct) =>
  pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : pct >= 33 ? 'D' : 'F';

export function attendanceStats(attendance, studentId) {
  const t = { P: 0, A: 0, L: 0, total: 0 };
  Object.values(attendance).forEach((rec) => {
    if (rec[studentId]) {
      t[rec[studentId]]++;
      t.total++;
    }
  });
  t.pct = t.total ? Math.round(((t.P + t.L) / t.total) * 100) : null;
  return t;
}

export function feeRows(student, payments) {
  const fee = termFee(student.classId);
  return FEE_TERMS.map((term) => {
    const paid = payments[student.id]?.[term.id] || 0;
    const balance = Math.max(fee - paid, 0);
    const status = !balance ? 'Paid' : term.due < isoDate() ? 'Overdue' : paid ? 'Partial' : 'Due';
    return { ...term, fee, paid, balance, status };
  });
}

const TONES = { Paid: 'success', Active: 'success', Overdue: 'danger', Due: 'warning', Partial: 'info', 'On Leave': 'warning' };
export const Badge = ({ value }) => (
  <span className={`badge rounded-pill text-bg-${TONES[value] || 'secondary'}`}>{value}</span>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="d-flex flex-wrap gap-3 justify-content-between align-items-end mb-4">
    <div>
      <h1 className="h3 mb-1">{title}</h1>
      {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
    </div>
    {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const Card = ({ title, action, children, className = '' }) => (
  <div className={`card h-100 ${className}`}>
    <div className="card-body">
      {title && (
        <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
          <h2 className="h6 fw-bold mb-0">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </div>
  </div>
);

export const Stat = ({ icon, label, value, tone = 'primary' }) => (
  <div className="col-6 col-xl-3">
    <Card>
      <div className="d-flex align-items-center gap-3 stat">
        <span className={`stat-icon bg-${tone}-subtle text-${tone}-emphasis`}><i className={`bi bi-${icon}`} /></span>
        <div className="min-w-0">
          <div className="stat-value">{value}</div>
          <div className="text-secondary small">{label}</div>
        </div>
      </div>
    </Card>
  </div>
);

export const Avatar = ({ name, large }) => (
  <span className={`avatar ${large ? 'avatar-lg' : ''}`} aria-hidden="true">
    {name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
  </span>
);

export const Empty = ({ children = 'Nothing to show yet.' }) => (
  <p className="text-center text-secondary py-4 mb-0">{children}</p>
);

/** Labelled input or select with Bootstrap validation styling. */
export function Field({ label, name, form, set, errors = {}, options, col = 'col-md-6', ...props }) {
  const common = {
    id: name,
    name,
    value: form[name] ?? '',
    onChange: (e) => set({ ...form, [name]: e.target.value }),
    ...props,
  };
  const invalid = errors[name] ? 'is-invalid' : '';
  return (
    <div className={col}>
      <label className="form-label" htmlFor={name}>{label}</label>
      {options ? (
        <select {...common} className={`form-select ${invalid}`}>
          <option value="">Select…</option>
          {options.map((o) => {
            const [v, text] = Array.isArray(o) ? o : [o, o];
            return <option key={v} value={v}>{text}</option>;
          })}
        </select>
      ) : (
        <input {...common} className={`form-control ${invalid}`} />
      )}
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );
}

export function validate(form, required) {
  const errors = {};
  required.forEach((k) => {
    if (!String(form[k] ?? '').trim()) errors[k] = 'This field is required';
  });
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email address';
  if (form.phone && !/^\d{10}$/.test(form.phone)) errors.phone = 'Enter a 10-digit phone number';
  return errors;
}

/** Class + section dropdowns. Value is "classId-section". */
export function SectionSelect({ classes, value, onChange }) {
  return (
    <select className="form-select w-auto" aria-label="Class and section" value={value} onChange={(e) => onChange(e.target.value)}>
      {classes.flatMap((c) =>
        c.sections.map((s) => <option key={`${c.id}-${s}`} value={`${c.id}-${s}`}>{c.name} – {s}</option>)
      )}
    </select>
  );
}
