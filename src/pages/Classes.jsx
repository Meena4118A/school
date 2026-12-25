import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { timetable } from '../data/seed.js';
import { PageHeader, Card } from '../components/ui.jsx';

export default function Classes() {
  const { user, classes, students, teachers, updateClass, notify } = useApp();
  const [selected, setSelected] = useState(classes[0].id);
  const [subject, setSubject] = useState('');
  const c = classes.find((x) => x.id === selected);
  const admin = user.role === 'admin';

  const addSection = () => {
    const next = String.fromCharCode(c.sections.at(-1).charCodeAt(0) + 1);
    updateClass(c.id, { sections: [...c.sections, next] });
    notify(`Section ${next} added to ${c.name}`);
  };
  const addSubject = (e) => {
    e.preventDefault();
    const name = subject.trim();
    if (!name) return;
    if (c.subjects.some((s) => s.toLowerCase() === name.toLowerCase())) return notify('That subject is already listed');
    updateClass(c.id, { subjects: [...c.subjects, name] });
    setSubject('');
    notify('Subject added');
  };
  const teacherNames = (name) => {
    const ids = new Set(c.sections.flatMap((s) => (timetable[`${c.id}-${s}`] || []).flat().filter((l) => l.subject === name).map((l) => l.teacherId)));
    return [...ids].map((id) => teachers.find((t) => t.id === id)?.name).filter(Boolean).join(', ') || 'Not assigned';
  };

  return (
    <>
      <PageHeader title="Classes" subtitle="Sections and subject information" />
      <div className="row g-3 mb-3">
        {classes.map((x) => (
          <div key={x.id} className="col-6 col-md-4 col-xl">
            <button className={`card w-100 h-100 text-start p-3 ${x.id === selected ? 'border border-2 border-warning' : ''}`} aria-pressed={x.id === selected} onClick={() => setSelected(x.id)}>
              <span className="stat-value">{x.name}</span>
              <span className="small text-secondary">{students.filter((s) => s.classId === x.id).length} students · {x.sections.length} sections</span>
            </button>
          </div>
        ))}
      </div>
      <div className="row g-3">
        <div className="col-lg-5">
          <Card title={`${c.name} sections`} action={admin && c.sections.length < 6 && <button className="btn btn-sm btn-outline-primary" onClick={addSection}>+ Add section</button>}>
            <table className="table">
              <thead><tr><th>Section</th><th>Room</th><th>Students</th></tr></thead>
              <tbody>
                {c.sections.map((s, i) => (
                  <tr key={s}><td>{c.id}-{s}</td><td>{c.room}, {c.id}0{i + 1}</td><td>{students.filter((x) => x.classId === c.id && x.section === s).length}</td></tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
        <div className="col-lg-7">
          <Card title="Subjects">
            <div className="table-responsive">
              <table className="table">
                <thead><tr><th>Subject</th><th>Teachers</th></tr></thead>
                <tbody>{c.subjects.map((s) => <tr key={s}><td className="fw-semibold">{s}</td><td>{teacherNames(s)}</td></tr>)}</tbody>
              </table>
            </div>
            {admin && (
              <form className="input-group mt-3" onSubmit={addSubject}>
                <input className="form-control" aria-label="New subject" placeholder="New subject name" value={subject} onChange={(e) => setSubject(e.target.value)} />
                <button className="btn btn-primary">Add subject</button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
