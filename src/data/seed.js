// Sample data. Everything here is fictional.
export const SCHOOL = {
  name: 'Maple Crest School',
  tagline: 'Learning today, leading tomorrow',
  session: '2026–27',
};

export const SUBJECTS = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi', 'Computer Science'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const PERIODS = ['08:30 – 09:15', '09:15 – 10:00', '10:00 – 10:45', '11:05 – 11:50', '11:50 – 12:35', '12:35 – 01:20'];

const FIRST = ['Aarav', 'Diya', 'Vivaan', 'Ananya', 'Aditya', 'Ishita', 'Kabir', 'Meera', 'Rohan', 'Saanvi', 'Arjun', 'Kiara', 'Dev', 'Nisha', 'Yash', 'Priya', 'Neel', 'Tara', 'Farhan', 'Zoya'];
const LAST = ['Sharma', 'Verma', 'Iyer', 'Khan', 'Patel', 'Nair', 'Das', 'Reddy', 'Gupta', 'Singh', 'Joseph', 'Mehta', 'Bose'];

/** Local date as YYYY-MM-DD. */
export const isoDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const classes = [6, 7, 8, 9, 10].map((grade, i) => ({
  id: String(grade),
  name: `Class ${grade}`,
  sections: ['A', 'B'],
  subjects: [...SUBJECTS],
  room: `Block ${i < 3 ? 'A' : 'B'}`,
}));

const teacherNames = [
  'Sunita Rao', 'George Mathew', 'Rakesh Kumar', 'Farida Sheikh', 'Anil Deshpande', 'Kavita Menon',
  'Sandeep Chauhan', 'Lakshmi Pillai', 'Manoj Tiwari', 'Rekha Joshi', 'Imran Ali', 'Sneha Kulkarni',
];

// Two teachers per subject.
export const teachers = teacherNames.map((name, i) => {
  const subject = SUBJECTS[Math.floor(i / 2)];
  return {
    id: `T${101 + i}`,
    name,
    subject,
    qualification: ['M.A., B.Ed.', 'M.Sc., B.Ed.', 'MCA, B.Ed.'][i % 3],
    experience: 3 + ((i * 5) % 14),
    phone: `98765${String(10000 + i * 137).slice(-5)}`,
    email: `${name.toLowerCase().replace(/ /g, '.')}@maplecrest.example`,
    joined: `${2012 + (i % 10)}-06-01`,
    status: i === 9 ? 'On Leave' : 'Active',
  };
});

export const students = [];
classes.forEach((c) =>
  c.sections.forEach((section) => {
    for (let r = 1; r <= 5; r++) {
      const n = students.length;
      const last = LAST[(n * 7) % LAST.length];
      const name = `${FIRST[n % FIRST.length]} ${last}`;
      students.push({
        id: `S${1001 + n}`,
        name,
        classId: c.id,
        section,
        roll: r,
        gender: n % 2 ? 'Female' : 'Male',
        dob: `${2026 - Number(c.id) - 6}-${String((n % 12) + 1).padStart(2, '0')}-${String((n % 27) + 1).padStart(2, '0')}`,
        parent: `${['Rajesh', 'Suman', 'Vikram', 'Deepa'][n % 4]} ${last}`,
        phone: `90000${String(20000 + n * 91).slice(-5)}`,
        email: `${name.toLowerCase().replace(/ /g, '.')}${n}@students.example`,
        address: `${12 + n}, ${['Lake View Road', 'Park Street', 'Temple Lane', 'MG Road'][n % 4]}`,
      });
    }
  })
);

/**
 * Ten students with hand-written details.
 * absent / late: days out of the last 20. unitTest / halfYearly: target marks %.
 * paid: amount paid for Term 1 to Term 4, as a share of the term fee.
 */
const extra = [
  ['Advik Malhotra', '6', 'A', 'Male', '2014-03-14', 'Sanjay Malhotra', '9810011001', '21 Rose Enclave', 1, 1, 88, 91, [1, 1, 1, 1]],
  ['Anika Banerjee', '6', 'B', 'Female', '2014-07-22', 'Mitali Banerjee', '9810011002', '8 Hill View Colony', 0, 1, 92, 94, [1, 1, 1, 0]],
  ['Reyansh Kapoor', '7', 'A', 'Male', '2013-01-09', 'Amit Kapoor', '9810011003', '45 Station Road', 3, 1, 68, 72, [1, 1, 0.5, 0]],
  ['Myra Fernandes', '7', 'B', 'Female', '2013-11-30', 'Joseph Fernandes', '9810011004', '3 Church Street', 2, 0, 79, 83, [1, 1, 1, 0]],
  ['Vihaan Chatterjee', '8', 'A', 'Male', '2012-05-18', 'Arindam Chatterjee', '9810011005', '17 Green Park', 5, 2, 56, 61, [1, 1, 0, 0]],
  ['Sara Qureshi', '8', 'B', 'Female', '2012-09-04', 'Nadeem Qureshi', '9810011006', '62 Rose Garden Lane', 1, 0, 85, 87, [1, 1, 1, 1]],
  ['Atharv Jadhav', '9', 'A', 'Male', '2011-02-25', 'Prakash Jadhav', '9810011007', '9 Shivaji Nagar', 4, 1, 63, 66, [1, 0.5, 0, 0]],
  ['Riya Agarwal', '9', 'B', 'Female', '2011-12-11', 'Neha Agarwal', '9810011008', '30 Civil Lines', 0, 0, 95, 96, [1, 1, 1, 1]],
  ['Ishaan Bhatt', '10', 'A', 'Male', '2010-06-07', 'Hemant Bhatt', '9810011009', '14 River Side Road', 2, 2, 74, 78, [1, 1, 1, 0]],
  ['Pari Saxena', '10', 'B', 'Female', '2010-08-19', 'Alok Saxena', '9810011010', '5 Ashok Vihar', 3, 0, 70, 76, [1, 1, 0.5, 0]],
].map(([name, classId, section, gender, dob, parent, phone, address, absent, late, unitTest, halfYearly, paid], i) => ({
  student: {
    id: `S${1051 + i}`, name, classId, section, roll: 6, gender, dob, parent, phone,
    email: `${name.toLowerCase().replace(/ /g, '.')}@students.example`, address,
  },
  absent, late, score: { ut1: unitTest, half: halfYearly }, paid,
}));
students.push(...extra.map((x) => x.student));

/**
 * Builds a clash-free weekly timetable: sections sharing a subject in the same
 * period are always given to different teachers.
 */
export const sectionKeys = classes.flatMap((c) => c.sections.map((s) => `${c.id}-${s}`));
export const timetable = Object.fromEntries(
  sectionKeys.map((key, i) => [
    key,
    DAYS.map((_, d) =>
      PERIODS.map((__, p) => {
        const s = (i + p + d) % SUBJECTS.length;
        return { subject: SUBJECTS[s], teacherId: `T${101 + s * 2 + (i < 6 ? 0 : 1)}` };
      })
    ),
  ])
);

// Attendance for the previous 20 weekdays: { 'date|class-section': { studentId: 'P'|'A'|'L' } }
export const attendance = (() => {
  const out = {};
  const day = new Date();
  let done = 0;
  while (done < 20) {
    day.setDate(day.getDate() - 1);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    done++;
    sectionKeys.forEach((key) => {
      const record = {};
      students.filter((s) => `${s.classId}-${s.section}` === key).forEach((s) => {
        const x = (Number(s.id.slice(1)) * 31 + done * 17) % 23;
        record[s.id] = x === 0 || x === 7 ? 'A' : x === 3 ? 'L' : 'P';
      });
      out[`${isoDate(day)}|${key}`] = record;
    });
  }
  // Apply the exact absent and late days of the ten detailed students.
  const days = [...new Set(Object.keys(out).map((k) => k.split('|')[0]))].sort();
  extra.forEach(({ student: s, absent, late }) => {
    days.forEach((date, i) => {
      // Multiplying by 7 spreads absences and late days across the month.
      const x = (i * 7) % 20;
      out[`${date}|${s.classId}-${s.section}`][s.id] = x < absent ? 'A' : x < absent + late ? 'L' : 'P';
    });
  });
  return out;
})();

export const exams = [
  { id: 'ut1', name: 'Unit Test 1', max: 25, start: '2026-07-20' },
  { id: 'half', name: 'Half Yearly', max: 100, start: '2026-09-21' },
  { id: 'ut2', name: 'Unit Test 2', max: 25, start: '2027-01-18' },
  { id: 'annual', name: 'Annual Exam', max: 100, start: '2027-03-08' },
];

// marks[examId][studentId][subject]; only completed exams have marks.
export const marks = Object.fromEntries(
  ['ut1', 'half'].map((id, e) => {
    const max = id === 'half' ? 100 : 25;
    return [
      id,
      Object.fromEntries(
        students.map((s, n) => [
          s.id,
          Object.fromEntries(SUBJECTS.map((sub, j) => [sub, Math.round(max * (0.45 + ((n * 13 + j * 7 + e * 5) % 53) / 100))])),
        ])
      ),
    ];
  })
);

// Subject marks for the ten detailed students; the offsets add up to zero.
extra.forEach(({ student, score }) => {
  Object.entries(score).forEach(([examId, pct]) => {
    const max = examId === 'half' ? 100 : 25;
    marks[examId][student.id] = Object.fromEntries(
      SUBJECTS.map((sub, j) => [sub, Math.round((max * (pct + [3, -2, 1, -3, 2, -1][j])) / 100)])
    );
  });
});

export const FEE_TERMS = [
  { id: 'q1', name: 'Term 1 (Apr–Jun)', due: '2026-04-10' },
  { id: 'q2', name: 'Term 2 (Jul–Sep)', due: '2026-07-10' },
  { id: 'q3', name: 'Term 3 (Oct–Dec)', due: '2026-10-10' },
  { id: 'q4', name: 'Term 4 (Jan–Mar)', due: '2027-01-10' },
];
export const termFee = (classId) => 9000 + (Number(classId) - 6) * 1000;

// payments: { studentId: { termId: amountPaid } }
export const payments = Object.fromEntries(
  students.map((s, n) => {
    const fee = termFee(s.classId);
    return [s.id, { q1: fee, q2: fee, q3: n % 7 === 0 ? 0 : n % 5 === 0 ? fee / 2 : fee, q4: n % 6 === 1 ? fee : 0 }];
  })
);

extra.forEach(({ student, paid }) => {
  const fee = termFee(student.classId);
  payments[student.id] = Object.fromEntries(FEE_TERMS.map((t, i) => [t.id, paid[i] * fee]));
});

export const announcements = [
  { id: 1, date: '2026-12-22', title: 'Winter break', body: 'School is closed for winter break from 25 December to 1 January.' },
  { id: 2, date: '2026-12-18', title: 'Term 4 fees', body: 'Term 4 fees are due by 10 January 2027.' },
  { id: 3, date: '2026-12-10', title: 'Unit Test 2 schedule', body: 'Unit Test 2 begins on 18 January. The date sheet is in the Exams module.' },
  { id: 4, date: '2026-12-02', title: 'Science exhibition', body: 'Student projects will be on display on 16 January. Parents are welcome.' },
];

export const events = [
  { date: '2027-01-02', title: 'School reopens' },
  { date: '2027-01-16', title: 'Science Exhibition' },
  { date: '2027-01-18', title: 'Unit Test 2 begins' },
  { date: '2027-01-26', title: 'Republic Day celebration' },
];
