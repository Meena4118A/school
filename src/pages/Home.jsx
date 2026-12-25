import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { SCHOOL, events } from '../data/seed.js';
import { Card, formatDate } from '../components/ui.jsx';

const HIGHLIGHTS = [
  ['book', 'Strong academics', 'A balanced curriculum with regular assessment and personal feedback.'],
  ['pc-display', 'Digital classrooms', 'Smart boards and a computer lab support hands-on learning.'],
  ['trophy', 'Sports & arts', 'Athletics, music, theatre and clubs for every interest.'],
  ['shield-check', 'Safe campus', 'Supervised premises, trained staff and a student counsellor.'],
];

export default function Home() {
  const { user, students, teachers, classes, announcements } = useApp();
  const [open, setOpen] = useState(false);
  // Plain anchors would clash with the hash router, so scroll by id.
  const go = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };
  const portal = user ? '/app' : '/login';

  return (
    <>
      <nav className="navbar navbar-expand-md sticky-top public-nav">
        <div className="container">
          <Link to="/" className="brand text-decoration-none"><i className="bi bi-mortarboard-fill" /> {SCHOOL.name}</Link>
          <button className="navbar-toggler" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
            <div className="navbar-nav ms-auto align-items-md-center gap-md-2">
              {[['about', 'About'], ['highlights', 'Highlights'], ['announcements', 'Announcements'], ['contact', 'Contact']].map(([id, label]) => (
                <button key={id} className="nav-link btn btn-link text-start" onClick={() => go(id)}>{label}</button>
              ))}
              <Link to={portal} className="btn btn-primary">{user ? 'Dashboard' : 'Login'}</Link>
            </div>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <div className="col-lg-8">
            <p className="eyebrow mb-2">Admissions open for {SCHOOL.session.replace('26–27', '27–28')}</p>
            <h1 className="mb-3">{SCHOOL.tagline}</h1>
            <p className="lead mb-4">{SCHOOL.name} is a co-educational school for Classes 6 to 10, where curious students grow into confident, responsible people.</p>
            <div className="d-flex flex-wrap gap-3">
              <Link to={portal} className="btn btn-accent btn-lg">Open school portal</Link>
              <button className="btn btn-outline-light btn-lg" onClick={() => go('about')}>Learn more</button>
            </div>
          </div>
        </div>
      </header>

      <div className="container stats-strip">
        <div className="card">
          <div className="row text-center py-3">
            {[[students.length, 'Students'], [teachers.length, 'Teachers'], [classes.reduce((n, c) => n + c.sections.length, 0), 'Sections'], ['1:' + Math.round(students.length / teachers.length || 0), 'Teacher ratio']].map(([v, l]) => (
              <div key={l} className="col-6 col-md-3 py-2">
                <div className="stat-value">{v}</div>
                <div className="text-secondary small">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="about" className="container py-5">
        <div className="row g-4">
          <div className="col-lg-6">
            <h2>About our school</h2>
            <p>We believe every child learns differently. Small sections let teachers know each student well, track progress and offer help early.</p>
            <p className="mb-0">Our school portal brings attendance, timetables, exam results and fees together for staff and students.</p>
          </div>
          <div className="col-lg-6">
            <Card title="Upcoming events">
              <ul className="list-group list-group-flush">
                {events.map((e) => (
                  <li key={e.title} className="list-group-item d-flex justify-content-between gap-3 px-0">
                    <span>{e.title}</span><span className="text-secondary small text-nowrap">{formatDate(e.date)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <section id="highlights" className="bg-white py-5">
        <div className="container">
          <h2 className="text-center mb-4">Why families choose us</h2>
          <div className="row g-4">
            {HIGHLIGHTS.map(([icon, title, text]) => (
              <div key={title} className="col-sm-6 col-lg-3">
                <Card className="text-center">
                  <i className={`bi bi-${icon} feature-icon`} />
                  <h3 className="h5 mt-2">{title}</h3>
                  <p className="text-secondary mb-0">{text}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="announcements" className="container py-5">
        <h2 className="mb-4">Announcements</h2>
        <div className="row g-3">
          {announcements.slice(0, 6).map((a) => (
            <div key={a.id} className="col-md-6">
              <Card>
                <div className="small text-secondary">{formatDate(a.date)}</div>
                <h3 className="h6 fw-bold mt-1">{a.title}</h3>
                <p className="mb-0">{a.body}</p>
              </Card>
            </div>
          ))}
        </div>
      </section>

      <footer id="contact" className="site-footer py-4">
        <div className="container d-flex flex-wrap justify-content-between gap-3">
          <div>
            <div className="fw-bold text-white">{SCHOOL.name}</div>
            <div className="small">12 Garden Avenue, Sample City</div>
          </div>
          <div className="small">
            <div><i className="bi bi-telephone me-2" />00000 00000</div>
            <div><i className="bi bi-envelope me-2" />office@maplecrest.example</div>
          </div>
          <div className="small align-self-end">Demo project with fictional data</div>
        </div>
      </footer>
    </>
  );
}
