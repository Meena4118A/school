import { createContext, useContext, useEffect, useState } from 'react';
import * as seed from '../data/seed.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Demo accounts only. A real system must authenticate on a server.
export const DEMO_USERS = {
  admin: { username: 'admin', password: 'admin123', name: 'Principal Admin', role: 'admin' },
  teacher: { username: 'teacher', password: 'teacher123', name: 'Sunita Rao', role: 'teacher', refId: 'T101' },
  student: { username: 'student', password: 'student123', name: 'Aarav Sharma', role: 'student', refId: 'S1001' },
};

/** useState that survives page reloads (falls back to memory if storage is blocked). */
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(`sms.v2.${key}`);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`sms.v2.${key}`, JSON.stringify(value));
    } catch { /* storage unavailable */ }
  }, [key, value]);
  return [value, setValue];
}

export function AppProvider({ children }) {
  const [user, setUser] = useStored('user', null);
  const [students, setStudents] = useStored('students', seed.students);
  const [teachers, setTeachers] = useStored('teachers', seed.teachers);
  const [classes, setClasses] = useStored('classes', seed.classes);
  const [attendance, setAttendance] = useStored('attendance', seed.attendance);
  const [marks, setMarks] = useStored('marks', seed.marks);
  const [payments, setPayments] = useStored('payments', seed.payments);
  const [announcements, setAnnouncements] = useStored('announcements', seed.announcements);
  const [toast, setToast] = useState('');
  // Last issued ID numbers. IDs are never reused, so a new record cannot inherit a deleted one's data.
  const [lastIds, setLastIds] = useStored('lastIds', { S: 1000 + seed.students.length, T: 100 + seed.teachers.length });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const upsert = (setter, prefix) => (record) => {
    const id = record.id || `${prefix}${lastIds[prefix] + 1}`;
    if (!record.id) setLastIds((n) => ({ ...n, [prefix]: n[prefix] + 1 }));
    setter((list) =>
      record.id ? list.map((x) => (x.id === id ? record : x)) : [...list, { ...record, id }]
    );
    return id;
  };

  const value = {
    user,
    students,
    teachers,
    classes,
    attendance,
    marks,
    payments,
    announcements,
    toast,
    notify: setToast,
    login(role, username, password) {
      const account = DEMO_USERS[role];
      if (username.trim().toLowerCase() !== account.username || password !== account.password) return false;
      const { password: _, ...safe } = account;
      setUser(safe);
      return true;
    },
    logout: () => setUser(null),
    saveStudent: upsert(setStudents, 'S'),
    saveTeacher: upsert(setTeachers, 'T'),
    removeStudent: (id) => setStudents((l) => l.filter((x) => x.id !== id)),
    removeTeacher: (id) => setTeachers((l) => l.filter((x) => x.id !== id)),
    updateClass: (id, patch) => setClasses((l) => l.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    saveAttendance: (key, record) => setAttendance((a) => ({ ...a, [key]: record })),
    saveMarks: (examId, rows) => setMarks((m) => ({ ...m, [examId]: { ...m[examId], ...rows } })),
    recordPayment: (studentId, termId, amount) =>
      setPayments((p) => ({
        ...p,
        [studentId]: { ...p[studentId], [termId]: (p[studentId]?.[termId] || 0) + amount },
      })),
    addAnnouncement: (a) => setAnnouncements((l) => [{ ...a, id: Date.now(), date: seed.isoDate() }, ...l]),
    removeAnnouncement: (id) => setAnnouncements((l) => l.filter((x) => x.id !== id)),
    resetData() {
      setStudents(seed.students);
      setTeachers(seed.teachers);
      setClasses(seed.classes);
      setAttendance(seed.attendance);
      setMarks(seed.marks);
      setPayments(seed.payments);
      setAnnouncements(seed.announcements);
      setLastIds({ S: 1000 + seed.students.length, T: 100 + seed.teachers.length });
      setToast('Sample data restored');
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
