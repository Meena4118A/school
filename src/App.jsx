import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { StudentList, StudentForm, StudentDetails } from './pages/Students.jsx';
import { TeacherList, TeacherForm, TeacherProfile } from './pages/Teachers.jsx';
import Classes from './pages/Classes.jsx';
import Attendance from './pages/Attendance.jsx';
import Timetable from './pages/Timetable.jsx';
import Exams from './pages/Exams.jsx';
import Fees from './pages/Fees.jsx';

/** Shows the page only to a signed-in user with an allowed role. */
function Guard({ roles, children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // braces matter: an effect must not return scrollTo's result
  }, [pathname]);

  const admin = (el) => <Guard roles={['admin']}>{el}</Guard>;
  const staff = (el) => <Guard roles={['admin', 'teacher']}>{el}</Guard>;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Guard><Layout /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="students" element={staff(<StudentList />)} />
        <Route path="students/new" element={admin(<StudentForm />)} />
        <Route path="students/:id" element={<StudentDetails />} />
        <Route path="students/:id/edit" element={admin(<StudentForm />)} />
        <Route path="teachers" element={admin(<TeacherList />)} />
        <Route path="teachers/new" element={admin(<TeacherForm />)} />
        <Route path="teachers/:id" element={<TeacherProfile />} />
        <Route path="teachers/:id/edit" element={admin(<TeacherForm />)} />
        <Route path="classes" element={staff(<Classes />)} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="exams" element={<Exams />} />
        <Route path="fees" element={<Guard roles={['admin', 'student']}><Fees /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
