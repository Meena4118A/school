import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DAYS, PERIODS, timetable } from '../data/seed.js';
import { PageHeader, Card, Empty, SectionSelect } from '../components/ui.jsx';

export default function Timetable() {
  const { user, students, teachers, classes } = useApp();
  const me = students.find((s) => s.id === user.refId);
  const [key, setKey] = useState(user.role === 'student' && me ? `${me.classId}-${me.section}` : '6-A');
  const [mine, setMine] = useState(user.role === 'teacher');
  const today = new Date().getDay() - 1; // Monday = 0

  const cell = (d, p) => {
    if (mine) {
      const found = Object.entries(timetable).find(([, w]) => w[d][p].teacherId === user.refId);
      return found ? <><div className="fw-semibold">Class {found[0]}</div><div className="small text-secondary">{found[1][d][p].subject}</div></> : <span className="text-secondary">Free</span>;
    }
    const lesson = timetable[key]?.[d][p];
    return (
      <>
        <div className="fw-semibold">{lesson.subject}</div>
        <div className="small text-secondary">{teachers.find((t) => t.id === lesson.teacherId)?.name || 'To be assigned'}</div>
      </>
    );
  };

  return (
    <>
      <PageHeader title="Timetable" subtitle={mine ? 'My teaching schedule' : `Class ${key} weekly schedule`}>
        {user.role === 'teacher' && (
          <button className="btn btn-outline-primary no-print" onClick={() => setMine(!mine)}>{mine ? 'View class timetables' : 'View my schedule'}</button>
        )}
        {user.role !== 'student' && !mine && <SectionSelect classes={classes} value={key} onChange={setKey} />}
        <button className="btn btn-primary no-print" onClick={() => window.print()}><i className="bi bi-printer me-1" />Print</button>
      </PageHeader>
      <Card>
        {!mine && !timetable[key] ? <Empty>The timetable for this new section has not been prepared yet.</Empty> : (
          <>
            <div className="table-responsive">
              <table className="table table-bordered timetable">
                <thead>
                  <tr><th>Time</th>{DAYS.map((d, i) => <th key={d} className={i === today ? 'today' : ''}>{d}</th>)}</tr>
                </thead>
                <tbody>
                  {PERIODS.map((time, p) => (
                    <tr key={time}>
                      <th className="small">{time}</th>
                      {DAYS.map((d, i) => <td key={d} className={i === today ? 'today' : ''}>{cell(i, p)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small text-secondary mb-0 mt-2">Short break 10:45 – 11:05. Scroll sideways on small screens.</p>
          </>
        )}
      </Card>
    </>
  );
}
