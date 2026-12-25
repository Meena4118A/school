# School Management System (Frontend)

React.js, Bootstrap 5, custom CSS3, JavaScript and HTML5. Built with Vite.

## Run
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev           # opens on http://localhost:5173
    npm run build         # production build in dist/
    npm run build:single  # one self-contained HTML file in dist-single/

## Demo logins
| Role    | Username | Password   |
|---------|----------|------------|
| Admin   | admin    | admin123   |
| Teacher | teacher  | teacher123 |
| Student | student  | student123 |

## Modules and access
| Module              | Admin | Teacher | Student |
|---------------------|-------|---------|---------|
| Home, Login         | yes   | yes     | yes     |
| Dashboard           | full overview | own lessons | own summary |
| Students            | add, edit, delete | view | own profile |
| Teachers            | add, edit, delete | own profile | no |
| Classes             | add sections and subjects | view | no |
| Attendance          | mark | mark | view own |
| Timetable           | all classes | own and all | own class |
| Exams and Results   | schedule, marks, results | same | schedule, own result |
| Fees                | view, record payments | no | view own |

## Structure
    src/
      main.jsx, App.jsx      entry point and routes (role guard)
      context/AppContext.jsx shared state, saved in localStorage
      data/seed.js           sample data (school name is in SCHOOL)
      components/            layout and reusable UI
      pages/                 one file per module
      styles.css             theme colours and responsive rules

## Limitations
- Frontend only. The login is a demonstration and is not secure; a real system needs a server,
  a database and server-side authentication.
- Data is stored in the browser. Admins can restore it with "Reset sample data".
- New sections have no timetable, and new subjects do not appear in timetables or exams.
- All names and data are fictional.
