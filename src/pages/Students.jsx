import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { exams, SUBJECTS } from '../data/seed.js';
import { PageHeader, Card, Avatar, Empty, Field, Badge, validate, formatDate, money, grade, feeRows, attendanceStats } from '../components/ui.jsx';

const PAGE = 10;

export function StudentList() {
  const { user, students, classes, removeStudent, notify } = useApp();
  const [q, setQ] = useState('');
  const [classId, setClassId] = useState('');
  const [section, setSection] = useState('');
  const [page, setPage] = useState(1);

  const rows = students.filter(
    (s) =>
      (!classId || s.classId === classId) &&
      (!section || s.section === section) &&
      `${s.name} ${s.id} ${s.parent}`.toLowerCase().includes(q.toLowerCase())
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const filter = (setter) => (e) => { setter(e.target.value); setPage(1); };

  const remove = (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    removeStudent(s.id);
    notify('Student deleted');
  };

  return (
    <>
      <PageHeader title="Students" subtitle={`${rows.length} of ${students.length} students`}>
        {user.role === 'admin' && <Link to="new" className="btn btn-primary"><i className="bi bi-person-plus me-1" />Register student</Link>}
      </PageHeader>
      <Card>
        <div className="row g-2 mb-3">
          <div className="col-12 col-md-6"><input type="search" className="form-control" aria-label="Search students" placeholder="Search by name, ID or parent" value={q} onChange={filter(setQ)} /></div>
          <div className="col-6 col-md-3">
            <select className="form-select" aria-label="Filter by class" value={classId} onChange={filter(setClassId)}>
              <option value="">All classes</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select" aria-label="Filter by section" value={section} onChange={filter(setSection)}>
              <option value="">All sections</option>
              {[...new Set(classes.flatMap((c) => c.sections))].sort().map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover">
            <thead><tr><th>Student</th><th>Class</th><th>Roll</th><th className="d-none d-md-table-cell">Parent</th><th className="d-none d-lg-table-cell">Phone</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {rows.slice((current - 1) * PAGE, current * PAGE).map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span className="d-none d-sm-inline"><Avatar name={s.name} /></span>
                      <div><Link to={s.id} className="fw-semibold text-decoration-none">{s.name}</Link><div className="small text-secondary">{s.id}</div></div>
                    </div>
                  </td>
                  <td className="text-nowrap">{s.classId}-{s.section}</td>
                  <td>{s.roll}</td>
                  <td className="d-none d-md-table-cell">{s.parent}</td>
                  <td className="d-none d-lg-table-cell">{s.phone}</td>
                  <td className="text-end text-nowrap">
                    <Link to={s.id} className="btn btn-sm btn-outline-primary" aria-label={`View ${s.name}`}><i className="bi bi-eye" /></Link>
                    {user.role === 'admin' && (
                      <>
                        <Link to={`${s.id}/edit`} className="btn btn-sm btn-outline-secondary ms-1" aria-label={`Edit ${s.name}`}><i className="bi bi-pencil" /></Link>
                        <button className="btn btn-sm btn-outline-danger ms-1" aria-label={`Delete ${s.name}`} onClick={() => remove(s)}><i className="bi bi-trash" /></button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty>No students match your search.</Empty>}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <span className="small text-secondary">Page {current} of {pages}</span>
          <div className="btn-group">
            <button className="btn btn-sm btn-outline-primary" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
            <button className="btn btn-sm btn-outline-primary" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      </Card>
    </>
  );
}

export function StudentForm() {
  const { id } = useParams();
  // key resets the form when switching between records
  return <StudentFormBody key={id || 'new'} id={id} />;
}

function StudentFormBody({ id }) {
  const { students, classes, saveStudent, notify } = useApp();
  const navigate = useNavigate();
  const existing = students.find((s) => s.id === id);
  const [form, set] = useState(existing || {});
  const [errors, setErrors] = useState({});
  if (id && !existing) return <Navigate to="/app/students" replace />;

  const cls = classes.find((c) => c.id === form.classId);
  const submit = (e) => {
    e.preventDefault();
    const found = validate(form, ['name', 'classId', 'section', 'roll', 'gender', 'dob', 'parent', 'phone']);
    if (students.some((s) => s.id !== id && s.classId === form.classId && s.section === form.section && s.roll === Number(form.roll)))
      found.roll = 'This roll number is already used in the section';
    if (form.roll && !(Number(form.roll) > 0 && Number.isInteger(Number(form.roll)))) found.roll = 'Enter a positive whole number';
    setErrors(found);
    if (Object.keys(found).length) return;
    const savedId = saveStudent({ ...form, name: form.name.trim(), roll: Number(form.roll) });
    notify(id ? 'Student updated' : 'Student registered');
    navigate(`/app/students/${savedId}`);
  };
  const f = { form, set, errors };

  return (
    <>
      <PageHeader title={id ? 'Edit student' : 'Student registration'} />
      <Card>
        <form className="row g-3" onSubmit={submit} noValidate>
          <Field {...f} label="Full name" name="name" />
          <Field {...f} label="Date of birth" name="dob" type="date" />
          <Field {...f} label="Class" name="classId" col="col-md-4" options={classes.map((c) => [c.id, c.name])} />
          <Field {...f} label="Section" name="section" col="col-md-4" options={cls?.sections || []} />
          <Field {...f} label="Roll number" name="roll" type="number" min="1" col="col-md-4" />
          <Field {...f} label="Gender" name="gender" options={['Female', 'Male', 'Other']} />
          <Field {...f} label="Parent / guardian" name="parent" />
          <Field {...f} label="Phone" name="phone" inputMode="numeric" />
          <Field {...f} label="Email (optional)" name="email" type="email" />
          <Field {...f} label="Address (optional)" name="address" col="col-12" />
          <div className="col-12 d-flex gap-2">
            <button className="btn btn-primary">{id ? 'Save changes' : 'Register student'}</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function StudentDetails() {
  const { id } = useParams();
  const { user, students, attendance, marks, payments } = useApp();
  if (user.role === 'student' && id !== user.refId) return <Navigate to="/app" replace />;
  const s = students.find((x) => x.id === id);
  if (!s) return <Empty>Student not found. <Link to="/app">Go to dashboard</Link></Empty>;

  const att = attendanceStats(attendance, s.id);
  const due = feeRows(s, payments);

  return (
    <>
      <PageHeader title="Student details">
        {user.role === 'admin' && <Link to="edit" className="btn btn-primary"><i className="bi bi-pencil me-1" />Edit</Link>}
      </PageHeader>
      <div className="row g-3">
        <div className="col-lg-4">
          <Card className="text-center">
            <Avatar name={s.name} large />
            <h2 className="h5 mt-3 mb-0">{s.name}</h2>
            <p className="text-secondary">{s.id} · Class {s.classId}-{s.section} · Roll {s.roll}</p>
          </Card>
        </div>
        <div className="col-lg-8">
          <Card title="Personal information">
            <dl className="row mb-0">
              {[['Date of birth', formatDate(s.dob)], ['Gender', s.gender], ['Parent / guardian', s.parent], ['Phone', s.phone], ['Email', s.email || '—'], ['Address', s.address || '—']].map(([k, v]) => (
                <div key={k} className="col-sm-6 mb-3"><dt className="small text-secondary fw-normal">{k}</dt><dd className="mb-0 fw-semibold text-break">{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
        <div className="col-md-4">
          <Card title="Attendance">
            <div className="stat-value">{att.pct === null ? 'No records' : `${att.pct}%`}</div>
            <div className="small text-secondary">{att.P} present · {att.L} late · {att.A} absent</div>
          </Card>
        </div>
        <div className="col-md-4">
          <Card title="Results">
            {exams.filter((e) => marks[e.id]?.[s.id]).map((e) => {
              const pct = Math.round((SUBJECTS.reduce((a, sub) => a + (marks[e.id][s.id][sub] || 0), 0) / (e.max * SUBJECTS.length)) * 100);
              return <div key={e.id} className="d-flex justify-content-between"><span>{e.name}</span><strong>{pct}% ({grade(pct)})</strong></div>;
            })}
            {!exams.some((e) => marks[e.id]?.[s.id]) && <span className="text-secondary">No marks yet</span>}
          </Card>
        </div>
        <div className="col-md-4">
          <Card title="Fees">
            {user.role === 'teacher' ? <span className="text-secondary">Visible to admin only</span> : due.map((r) => (
              <div key={r.id} className="d-flex justify-content-between gap-2 mb-1">
                <span className="small">{r.name}</span>
                <span className="text-nowrap">{r.balance > 0 && <span className="small me-1">{money(r.balance)}</span>}<Badge value={r.status} /></span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
