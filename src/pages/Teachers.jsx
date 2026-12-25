import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { SUBJECTS, timetable } from '../data/seed.js';
import { PageHeader, Card, Avatar, Badge, Empty, Field, validate, formatDate } from '../components/ui.jsx';

export function TeacherList() {
  const { teachers, removeTeacher, notify } = useApp();
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const rows = teachers.filter(
    (t) => (!subject || t.subject === subject) && `${t.name} ${t.id}`.toLowerCase().includes(q.toLowerCase())
  );
  const remove = (t) => {
    if (!window.confirm(`Delete ${t.name}?`)) return;
    removeTeacher(t.id);
    notify('Teacher deleted');
  };
  return (
    <>
      <PageHeader title="Teachers" subtitle={`${rows.length} of ${teachers.length} teachers`}>
        <Link to="new" className="btn btn-primary"><i className="bi bi-person-plus me-1" />Register teacher</Link>
      </PageHeader>
      <div className="row g-2 mb-3">
        <div className="col-md-8"><input type="search" className="form-control" aria-label="Search teachers" placeholder="Search by name or ID" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="col-md-4">
          <select className="form-select" aria-label="Filter by subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="row g-3">
        {rows.map((t) => (
          <div key={t.id} className="col-sm-6 col-xl-4">
            <Card>
              <div className="d-flex gap-3 align-items-center">
                <Avatar name={t.name} />
                <div className="min-w-0 flex-grow-1">
                  <div className="fw-bold text-truncate">{t.name}</div>
                  <div className="small text-secondary">{t.subject} · {t.id}</div>
                </div>
                <Badge value={t.status} />
              </div>
              <div className="d-flex gap-2 mt-3">
                <Link to={t.id} className="btn btn-sm btn-primary flex-grow-1">View profile</Link>
                <Link to={`${t.id}/edit`} className="btn btn-sm btn-outline-secondary" aria-label={`Edit ${t.name}`}><i className="bi bi-pencil" /></Link>
                <button className="btn btn-sm btn-outline-danger" aria-label={`Delete ${t.name}`} onClick={() => remove(t)}><i className="bi bi-trash" /></button>
              </div>
            </Card>
          </div>
        ))}
      </div>
      {!rows.length && <Empty>No teachers match your search.</Empty>}
    </>
  );
}

export function TeacherForm() {
  const { id } = useParams();
  return <TeacherFormBody key={id || 'new'} id={id} />;
}

function TeacherFormBody({ id }) {
  const { teachers, saveTeacher, notify } = useApp();
  const navigate = useNavigate();
  const existing = teachers.find((t) => t.id === id);
  const [form, set] = useState(existing || { status: 'Active' });
  const [errors, setErrors] = useState({});
  if (id && !existing) return <Navigate to="/app/teachers" replace />;

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form, ['name', 'subject', 'qualification', 'experience', 'phone', 'email', 'joined', 'status']);
    if (Number(form.experience) < 0) found.experience = 'Cannot be negative';
    setErrors(found);
    if (Object.keys(found).length) return;
    const savedId = saveTeacher({ ...form, name: form.name.trim(), experience: Number(form.experience) });
    notify(id ? 'Teacher updated' : 'Teacher registered');
    navigate(`/app/teachers/${savedId}`);
  };
  const f = { form, set, errors };

  return (
    <>
      <PageHeader title={id ? 'Edit teacher' : 'Teacher registration'} />
      <Card>
        <form className="row g-3" onSubmit={submit} noValidate>
          <Field {...f} label="Full name" name="name" />
          <Field {...f} label="Subject" name="subject" options={SUBJECTS} />
          <Field {...f} label="Qualification" name="qualification" />
          <Field {...f} label="Experience (years)" name="experience" type="number" min="0" />
          <Field {...f} label="Phone" name="phone" inputMode="numeric" />
          <Field {...f} label="Email" name="email" type="email" />
          <Field {...f} label="Joining date" name="joined" type="date" />
          <Field {...f} label="Status" name="status" options={['Active', 'On Leave']} />
          <div className="col-12 d-flex gap-2">
            <button className="btn btn-primary">{id ? 'Save changes' : 'Register teacher'}</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function TeacherProfile() {
  const { id } = useParams();
  const { user, teachers } = useApp();
  if (user.role !== 'admin' && user.refId !== id) return <Navigate to="/app" replace />;
  const t = teachers.find((x) => x.id === id);
  if (!t) return <Empty>Teacher not found. <Link to="/app">Go to dashboard</Link></Empty>;

  const load = {};
  Object.entries(timetable).forEach(([key, week]) =>
    week.flat().forEach((l) => { if (l.teacherId === t.id) load[key] = (load[key] || 0) + 1; })
  );

  return (
    <>
      <PageHeader title="Teacher profile">
        {user.role === 'admin' && <Link to="edit" className="btn btn-primary"><i className="bi bi-pencil me-1" />Edit</Link>}
      </PageHeader>
      <div className="row g-3">
        <div className="col-lg-4">
          <Card className="text-center">
            <Avatar name={t.name} large />
            <h2 className="h5 mt-3 mb-1">{t.name}</h2>
            <p className="text-secondary mb-2">{t.subject} · {t.id}</p>
            <Badge value={t.status} />
          </Card>
        </div>
        <div className="col-lg-8">
          <Card title="Profile">
            <dl className="row mb-0">
              {[['Qualification', t.qualification], ['Experience', `${t.experience} years`], ['Phone', t.phone], ['Email', t.email], ['Joined', formatDate(t.joined)]].map(([k, v]) => (
                <div key={k} className="col-sm-6 mb-3"><dt className="small text-secondary fw-normal">{k}</dt><dd className="mb-0 fw-semibold text-break">{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
        <div className="col-12">
          <Card title="Weekly teaching load">
            {Object.keys(load).length ? (
              <div className="d-flex flex-wrap gap-2">
                {Object.entries(load).map(([k, n]) => <span key={k} className="badge text-bg-light border fs-6 fw-normal">Class {k}: {n} periods</span>)}
              </div>
            ) : <Empty>No periods assigned yet.</Empty>}
          </Card>
        </div>
      </div>
    </>
  );
}
