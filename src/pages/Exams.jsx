import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { exams, SUBJECTS, isoDate } from '../data/seed.js';
import { PageHeader, Card, Empty, SectionSelect, formatDate, grade } from '../components/ui.jsx';

/** One paper per weekday, starting from the exam's first date. */
function datesheet(exam) {
  const day = new Date(`${exam.start}T00:00:00`);
  return SUBJECTS.map((subject) => {
    while (day.getDay() === 0 || day.getDay() === 6) day.setDate(day.getDate() + 1);
    const date = isoDate(day);
    day.setDate(day.getDate() + 1);
    return { subject, date };
  });
}

function summary(exam, row) {
  if (!row || SUBJECTS.some((s) => row[s] === undefined || row[s] === '')) return null;
  const total = SUBJECTS.reduce((a, s) => a + Number(row[s]), 0);
  const pct = Math.round((total / (exam.max * SUBJECTS.length)) * 1000) / 10;
  const failed = SUBJECTS.some((s) => Number(row[s]) < exam.max * 0.33);
  return { total, pct, grade: failed ? 'F' : grade(pct), result: failed ? 'Fail' : 'Pass' };
}

export default function Exams() {
  const { user } = useApp();
  const [tab, setTab] = useState('schedule');
  const tabs = [['schedule', 'Exam schedule'], user.role !== 'student' && ['marks', 'Enter marks'], ['results', 'Results']].filter(Boolean);
  return (
    <>
      <PageHeader title="Examinations & Results" />
      <ul className="nav nav-pills mb-3 gap-1">
        {tabs.map(([id, label]) => (
          <li key={id} className="nav-item">
            <button className={`nav-link ${tab === id ? 'active bg-primary' : ''}`} onClick={() => setTab(id)}>{label}</button>
          </li>
        ))}
      </ul>
      {tab === 'schedule' && <Schedule />}
      {tab === 'marks' && <EnterMarks />}
      {tab === 'results' && <Results />}
    </>
  );
}

function Schedule() {
  return (
    <div className="row g-3">
      {[...exams].reverse().map((e) => (
        <div key={e.id} className="col-md-6">
          <Card title={e.name} action={<span className={`badge text-bg-${e.start > isoDate() ? 'warning' : 'success'}`}>{e.start > isoDate() ? 'Upcoming' : 'Completed'}</span>}>
            <table className="table">
              <thead><tr><th>Date</th><th>Subject</th><th>Max</th></tr></thead>
              <tbody>{datesheet(e).map((p) => <tr key={p.subject}><td className="text-nowrap">{formatDate(p.date)}</td><td>{p.subject}</td><td>{e.max}</td></tr>)}</tbody>
            </table>
          </Card>
        </div>
      ))}
    </div>
  );
}

function ExamSelect({ value, onChange, list }) {
  return (
    <select className="form-select w-auto" aria-label="Exam" value={value} onChange={(e) => onChange(e.target.value)}>
      {list.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
    </select>
  );
}

function EnterMarks() {
  const { classes } = useApp();
  // Marks can be entered only for exams that have started.
  const open = exams.filter((e) => e.start <= isoDate());
  const [examId, setExamId] = useState(open.at(-1)?.id);
  const [key, setKey] = useState('6-A');
  if (!open.length) return <Card><Empty>No exam has started yet.</Empty></Card>;
  return (
    <Card>
      <div className="d-flex flex-wrap gap-2 mb-3">
        <ExamSelect value={examId} onChange={setExamId} list={open} />
        <SectionSelect classes={classes} value={key} onChange={setKey} />
      </div>
      <MarksSheet key={`${examId}|${key}`} exam={exams.find((e) => e.id === examId)} section={key} />
    </Card>
  );
}

function MarksSheet({ exam, section }) {
  const { students, marks, saveMarks, notify } = useApp();
  const list = students.filter((s) => `${s.classId}-${s.section}` === section);
  const [rows, setRows] = useState(() => Object.fromEntries(list.map((s) => [s.id, { ...marks[exam.id]?.[s.id] }])));
  const bad = (v) => v !== undefined && v !== '' && (Number(v) < 0 || Number(v) > exam.max);
  const invalid = Object.values(rows).some((r) => Object.values(r).some(bad));
  if (!list.length) return <Empty>No students in this section.</Empty>;

  const save = (e) => {
    e.preventDefault();
    const clean = Object.fromEntries(
      Object.entries(rows).map(([id, r]) => [id, Object.fromEntries(Object.entries(r).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]))])
    );
    saveMarks(exam.id, clean);
    notify('Marks saved');
  };

  return (
    <form onSubmit={save} noValidate>
      <div className="table-responsive">
        <table className="table">
          <thead><tr><th>Student</th>{SUBJECTS.map((s) => <th key={s}>{s}</th>)}</tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td className="text-nowrap fw-semibold">{s.name}</td>
                {SUBJECTS.map((sub) => (
                  <td key={sub}>
                    <input type="number" min="0" max={exam.max} aria-label={`${s.name} ${sub}`}
                      className={`form-control form-control-sm marks-input ${bad(rows[s.id]?.[sub]) ? 'is-invalid' : ''}`}
                      value={rows[s.id]?.[sub] ?? ''}
                      onChange={(e) => setRows({ ...rows, [s.id]: { ...rows[s.id], [sub]: e.target.value } })} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="btn btn-primary mt-3" disabled={invalid}>Save marks</button>
      <span className={`small ms-2 ${invalid ? 'text-danger' : 'text-secondary'}`}>Marks must be between 0 and {exam.max}.</span>
    </form>
  );
}

function Results() {
  const { user, students, classes, marks } = useApp();
  const done = exams.filter((e) => marks[e.id]);
  const [examId, setExamId] = useState(done.at(-1)?.id);
  const [key, setKey] = useState('6-A');
  const exam = exams.find((e) => e.id === examId);
  if (!exam) return <Card><Empty>No results published yet.</Empty></Card>;

  if (user.role === 'student') {
    const row = marks[examId]?.[user.refId];
    const s = summary(exam, row);
    return (
      <Card>
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
          <ExamSelect value={examId} onChange={setExamId} list={done} />
          <button className="btn btn-outline-primary no-print" onClick={() => window.print()}><i className="bi bi-printer me-1" />Print result</button>
        </div>
        <h2 className="h5">{user.name} · {exam.name}</h2>
        {!s ? <Empty>Your result is not available yet.</Empty> : (
          <>
            <table className="table">
              <thead><tr><th>Subject</th><th>Marks</th><th>Max</th><th>Grade</th></tr></thead>
              <tbody>{SUBJECTS.map((sub) => <tr key={sub}><td>{sub}</td><td>{row[sub]}</td><td>{exam.max}</td><td>{grade((row[sub] / exam.max) * 100)}</td></tr>)}</tbody>
            </table>
            <div className="alert alert-light border mt-3 mb-0">Total <strong>{s.total}/{exam.max * SUBJECTS.length}</strong> · Percentage <strong>{s.pct}%</strong> · Grade <strong>{s.grade}</strong> · <strong>{s.result}</strong></div>
          </>
        )}
      </Card>
    );
  }

  const ranked = students
    .filter((s) => `${s.classId}-${s.section}` === key)
    .map((s) => ({ ...s, ...summary(exam, marks[examId]?.[s.id]) }))
    .sort((a, b) => (b.total ?? -1) - (a.total ?? -1));

  return (
    <Card>
      <div className="d-flex flex-wrap gap-2 mb-3">
        <ExamSelect value={examId} onChange={setExamId} list={done} />
        <SectionSelect classes={classes} value={key} onChange={setKey} />
      </div>
      <div className="table-responsive">
        <table className="table table-hover">
          <thead><tr><th>Rank</th><th>Student</th><th>Total</th><th>%</th><th>Grade</th><th>Result</th></tr></thead>
          <tbody>
            {ranked.map((r, i) => (
              <tr key={r.id}>
                <td>{r.total === undefined ? '—' : i + 1}</td>
                <td className="fw-semibold">{r.name}</td>
                <td>{r.total ?? '—'}</td><td>{r.pct ?? '—'}</td><td>{r.grade ?? '—'}</td>
                <td>{r.result ? <span className={`badge text-bg-${r.result === 'Pass' ? 'success' : 'danger'}`}>{r.result}</span> : 'Pending'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!ranked.length && <Empty>No students in this section.</Empty>}
    </Card>
  );
}
