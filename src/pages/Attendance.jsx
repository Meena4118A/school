import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { isoDate } from '../data/seed.js';
import { PageHeader, Card, Stat, Empty, SectionSelect, formatDate, attendanceStats } from '../components/ui.jsx';

const OPTIONS = [['P', 'Present', 'success'], ['A', 'Absent', 'danger'], ['L', 'Late', 'warning']];

export default function Attendance() {
  const { user } = useApp();
  return user.role === 'student' ? <MyAttendance /> : <MarkAttendance />;
}

function MarkAttendance() {
  const { classes } = useApp();
  const [key, setKey] = useState('6-A');
  const [date, setDate] = useState(isoDate());
  const sunday = new Date(`${date}T00:00:00`).getDay() === 0;
  return (
    <>
      <PageHeader title="Attendance" subtitle="Mark daily attendance by class and section">
        <SectionSelect classes={classes} value={key} onChange={setKey} />
        <input type="date" className="form-control w-auto" aria-label="Date" value={date} max={isoDate()} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </PageHeader>
      {sunday ? <Card><Empty>{formatDate(date)} is a Sunday. Choose another date.</Empty></Card> : <Register key={`${date}|${key}`} date={date} section={key} />}
    </>
  );
}

function Register({ date, section }) {
  const { students, attendance, saveAttendance, notify } = useApp();
  const id = `${date}|${section}`;
  const list = students.filter((s) => `${s.classId}-${s.section}` === section).sort((a, b) => a.roll - b.roll);
  const [record, setRecord] = useState(attendance[id] || {});
  const marked = list.filter((s) => record[s.id]).length;
  const count = (v) => list.filter((s) => record[s.id] === v).length;

  if (!list.length) return <Card><Empty>No students in this section.</Empty></Card>;

  const save = () => {
    saveAttendance(id, record);
    notify(`Attendance saved for ${formatDate(date)}`);
  };

  return (
    <div className="row g-3">
      <Stat icon="check-circle" label="Present" value={count('P')} tone="success" />
      <Stat icon="x-circle" label="Absent" value={count('A')} tone="danger" />
      <Stat icon="hourglass-split" label="Late" value={count('L')} tone="warning" />
      <Stat icon="question-circle" label="Not marked" value={list.length - marked} tone="secondary" />
      <div className="col-12">
        <Card title={attendance[id] ? 'Saved register (you can edit it)' : 'New register'}
          action={<button className="btn btn-sm btn-outline-primary" onClick={() => setRecord(Object.fromEntries(list.map((s) => [s.id, 'P'])))}>Mark all present</button>}>
          <ul className="list-group list-group-flush">
            {list.map((s) => (
              <li key={s.id} className="list-group-item px-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div><span className="text-secondary me-2">{s.roll}.</span><strong>{s.name}</strong></div>
                <div className="btn-group btn-group-sm" role="group" aria-label={`Attendance for ${s.name}`}>
                  {OPTIONS.map(([v, label, tone]) => (
                    <button key={v} aria-pressed={record[s.id] === v} className={`btn ${record[s.id] === v ? `btn-${tone}` : 'btn-outline-secondary'}`}
                      onClick={() => setRecord({ ...record, [s.id]: v })}>{label}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <button className="btn btn-primary mt-3" disabled={marked < list.length} onClick={save}>Save attendance</button>
          {marked < list.length && <span className="small text-secondary ms-2">Mark every student to save.</span>}
        </Card>
      </div>
    </div>
  );
}

function MyAttendance() {
  const { user, attendance } = useApp();
  const t = attendanceStats(attendance, user.refId);
  const history = Object.entries(attendance)
    .filter(([, r]) => r[user.refId])
    .map(([k, r]) => [k.split('|')[0], r[user.refId]])
    .sort((a, b) => b[0].localeCompare(a[0]));
  return (
    <>
      <PageHeader title="My attendance" />
      <div className="row g-3">
        <Stat icon="graph-up" label="Overall" value={t.pct === null ? '—' : `${t.pct}%`} />
        <Stat icon="check-circle" label="Present" value={t.P} tone="success" />
        <Stat icon="x-circle" label="Absent" value={t.A} tone="danger" />
        <Stat icon="hourglass-split" label="Late" value={t.L} tone="warning" />
        <div className="col-12">
          <Card title="Recent days">
            <table className="table">
              <thead><tr><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {history.map(([d, v]) => {
                  const [, label, tone] = OPTIONS.find((o) => o[0] === v);
                  return <tr key={d}><td>{formatDate(d)}</td><td><span className={`badge text-bg-${tone}`}>{label}</span></td></tr>;
                })}
              </tbody>
            </table>
            {!history.length && <Empty />}
          </Card>
        </div>
      </div>
    </>
  );
}
