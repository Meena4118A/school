import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { DAYS, PERIODS, events, timetable } from '../data/seed.js';
import { PageHeader, Card, Stat, Empty, formatDate, money, feeRows, attendanceStats } from '../components/ui.jsx';

export default function Dashboard() {
  const { user } = useApp();
  return (
    <>
      <PageHeader title={user.role === 'admin' ? 'Admin Dashboard' : `Welcome, ${user.name}`} subtitle={formatDate(new Date().toLocaleDateString('en-CA'))} />
      {user.role === 'admin' ? <AdminView /> : user.role === 'teacher' ? <TeacherView /> : <StudentView />}
    </>
  );
}

function Events() {
  return (
    <Card title="School activities">
      <ul className="list-group list-group-flush">
        {events.map((e) => (
          <li key={e.title} className="list-group-item px-0 d-flex justify-content-between gap-2">
            <span><i className="bi bi-calendar-event me-2 text-warning" />{e.title}</span>
            <span className="small text-secondary text-nowrap">{formatDate(e.date)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function AdminView() {
  const { students, teachers, classes, attendance, payments, announcements, addAnnouncement, removeAnnouncement, notify } = useApp();
  const [draft, setDraft] = useState({ title: '', body: '' });

  const pending = students.reduce((sum, s) => sum + feeRows(s, payments).filter((r) => r.status !== 'Paid').reduce((a, r) => a + r.balance, 0), 0);
  const dates = [...new Set(Object.keys(attendance).map((k) => k.split('|')[0]))].sort();
  const latest = dates.at(-1);
  const byClass = classes.map((c) => {
    const marks = c.sections.flatMap((s) => Object.values(attendance[`${latest}|${c.id}-${s}`] || {}));
    return {
      ...c,
      count: students.filter((s) => s.classId === c.id).length,
      pct: marks.length ? Math.round((marks.filter((m) => m !== 'A').length / marks.length) * 100) : null,
    };
  });

  const post = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.body.trim()) return;
    addAnnouncement(draft);
    setDraft({ title: '', body: '' });
    notify('Announcement posted on the home page');
  };

  return (
    <div className="row g-3">
      <Stat icon="people" label="Students" value={students.length} />
      <Stat icon="person-workspace" label="Teachers" value={teachers.length} tone="success" />
      <Stat icon="building" label="Classes" value={classes.length} tone="info" />
      <Stat icon="cash-coin" label="Fees pending" value={money(pending)} tone="danger" />

      <div className="col-lg-7">
        <Card title={latest ? `Attendance on ${formatDate(latest)}` : 'Attendance'}>
          {byClass.map((c) => (
            <div key={c.id} className="mb-3">
              <div className="d-flex justify-content-between small mb-1">
                <span>{c.name} · {c.count} students</span>
                <strong>{c.pct === null ? 'Not marked' : `${c.pct}%`}</strong>
              </div>
              <div className="progress" style={{ height: 8 }}><div className="progress-bar" style={{ width: `${c.pct || 0}%` }} /></div>
            </div>
          ))}
        </Card>
      </div>
      <div className="col-lg-5"><Events /></div>

      <div className="col-12">
        <Card title="Announcements">
          <form className="row g-2 mb-3" onSubmit={post}>
            <div className="col-md-3"><input className="form-control" aria-label="Title" placeholder="Title" required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
            <div className="col-md-7"><input className="form-control" aria-label="Message" placeholder="Message" required value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></div>
            <div className="col-md-2"><button className="btn btn-primary w-100">Post</button></div>
          </form>
          {!announcements.length && <Empty />}
          <ul className="list-group list-group-flush">
            {announcements.map((a) => (
              <li key={a.id} className="list-group-item px-0 d-flex justify-content-between gap-3">
                <div><strong>{a.title}</strong> <span className="small text-secondary">· {formatDate(a.date)}</span><div>{a.body}</div></div>
                <button className="btn btn-sm btn-outline-danger align-self-center" aria-label={`Delete ${a.title}`} onClick={() => removeAnnouncement(a.id)}><i className="bi bi-trash" /></button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function todayIndex() {
  const d = new Date().getDay();
  return d >= 1 && d <= 5 ? d - 1 : 0;
}

function TeacherView() {
  const { user, students } = useApp();
  const day = todayIndex();
  const lessons = PERIODS.flatMap((time, p) =>
    Object.entries(timetable).filter(([, w]) => w[day][p].teacherId === user.refId).map(([key]) => ({ time, key }))
  );
  const sections = new Set(Object.entries(timetable).filter(([, w]) => w.some((d) => d.some((l) => l.teacherId === user.refId))).map(([k]) => k));
  const mine = students.filter((s) => sections.has(`${s.classId}-${s.section}`));
  return (
    <div className="row g-3">
      <Stat icon="building" label="My sections" value={sections.size} />
      <Stat icon="people" label="My students" value={mine.length} tone="success" />
      <Stat icon="clock" label={`Periods on ${DAYS[day]}`} value={lessons.length} tone="info" />
      <Stat icon="award" label="Next exam" value="18 Jan" tone="warning" />
      <div className="col-lg-7">
        <Card title={`${DAYS[day]}'s lessons`} action={<Link to="/app/attendance" className="btn btn-sm btn-primary">Mark attendance</Link>}>
          <table className="table">
            <thead><tr><th>Time</th><th>Class</th></tr></thead>
            <tbody>{lessons.map((l) => <tr key={l.time}><td>{l.time}</td><td>Class {l.key}</td></tr>)}</tbody>
          </table>
        </Card>
      </div>
      <div className="col-lg-5"><Events /></div>
    </div>
  );
}

function StudentView() {
  const { user, students, attendance, payments } = useApp();
  const me = students.find((s) => s.id === user.refId);
  if (!me) return <Empty>Your student record is not available. Ask the admin to restore it.</Empty>;
  const att = attendanceStats(attendance, me.id);
  const due = feeRows(me, payments).reduce((a, r) => a + r.balance, 0);
  const day = todayIndex();
  return (
    <div className="row g-3">
      <Stat icon="building" label="Class" value={`${me.classId}-${me.section}`} />
      <Stat icon="calendar-check" label="Attendance" value={att.pct === null ? '—' : `${att.pct}%`} tone="success" />
      <Stat icon="cash-coin" label="Fee balance" value={money(due)} tone="danger" />
      <Stat icon="award" label="Next exam" value="18 Jan" tone="warning" />
      <div className="col-lg-7">
        <Card title={`${DAYS[day]}'s classes`} action={<Link to="/app/timetable">Full week</Link>}>
          <table className="table">
            <thead><tr><th>Time</th><th>Subject</th></tr></thead>
            <tbody>{timetable[`${me.classId}-${me.section}`]?.[day].map((l, p) => <tr key={p}><td>{PERIODS[p]}</td><td>{l.subject}</td></tr>)}</tbody>
          </table>
        </Card>
      </div>
      <div className="col-lg-5"><Events /></div>
    </div>
  );
}
