# CIS 3339 Homework 1 – Student Management System

A full-stack student management app built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express**, and **MongoDB**. It replaces the original HTML/JavaScript + `students.json` starter project.

You can:

- **Students:** add, search (by name or student ID), view details, and delete
- **Courses:** add, list, and delete
- **Enrollments:** enroll a student in a course, view a course roster, and remove a student from a course

Duplicate students, courses, and enrollments are rejected. Deleting a student or a course also deletes the enrollments that belong to it.

---

## Required software

| Software | Version |
| --- | --- |
| Node.js | 18.18 or newer (20 or 22 LTS recommended) |
| npm | comes with Node.js |
| MongoDB Community Edition | 7.0 or newer, running locally on port 27017 |

You don't need MongoDB Atlas, a database username or password, or any cloud service.

## Environment variables

The real `.env` file is committed in the **project root**:

```
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB connection string. The `cis3339_homework1` database is created automatically. |
| `PORT` | Port that Express listens on (default `3000`). |

## Start MongoDB Community Edition

Start MongoDB before you start the app.

- **macOS (Homebrew):** `brew services start mongodb-community`
- **Windows:** MongoDB is usually installed as a service and starts on its own. If it isn't running, open *Services*, find **MongoDB Server**, and click **Start**, or run `net start MongoDB` in an administrator terminal.
- **Linux:** `sudo systemctl start mongod`

You don't have to create the database ahead of time. When the app starts, it creates the `students`, `courses`, and `enrollments` collections and all of their indexes. There are no seed, migration, or import steps.

## Install, build and run (production)

Run these from the **project root**:

```bash
npm install      # installs root, backend/ and frontend/ dependencies
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built Vue app
```

Then open **http://localhost:3000** in your browser.

Express serves both the REST API (`/api/...`) and the production Vue build. Refreshing any page (for example `/courses` or `/enrollments`) still works, because unknown routes fall back to `index.html` for Vue Router.

If MongoDB isn't running, the server keeps running and retries the connection every 5 seconds. Until it connects, the app shows a "database not available" message.

### Development mode (optional)

Use two terminals:

```bash
npm run dev:backend    # Express with auto-restart on http://localhost:3000
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to :3000)
```

---

## Project structure

```
.env                      MongoDB connection string + port (committed)
package.json              root scripts: install / build / start
backend/
  server.js               loads .env, starts Express, connects to MongoDB
  src/app.js              middleware, API routes, serves frontend/dist + history fallback
  src/db.js               connection with retry, auto-creates collections and indexes
  src/models/             Mongoose schemas: Student, Course, Enrollment
  src/routes/             students.js, courses.js, enrollments.js
  src/middleware/errors.js  validation / 404 / 409 / 503 error handling
frontend/
  vite.config.js
  src/main.js             creates the app with Pinia + Router
  src/router/             routes: /, /students, /courses, /enrollments, 404
  src/stores/             Pinia stores: students, courses, enrollments, ui (toasts + confirm)
  src/views/              one view per page
  src/components/         reusable components (forms, tables, roster, FormField, dialogs...)
  src/api/http.js         fetch wrapper with error handling
  src/composables/validators.js   client-side validation rules
```

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| GET | `/api/students?search=john` | List students, or search by name (partial, case-insensitive) or student ID |
| GET | `/api/students/:studentId` | One student, including enrolled courses |
| POST | `/api/students` | Add `{ name, studentId, phone, zip }` → `201`, `400` invalid, `409` duplicate ID |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments → `200`, `404` |
| GET | `/api/courses` | List courses with enrollment counts |
| POST | `/api/courses` | Add `{ courseId, name }` → `201`, `400`, `409` duplicate |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments → `200`, `404` |
| GET | `/api/enrollments?courseId=CIS%203339` | Roster of students in a course |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` → `201`, `404` missing student/course, `409` duplicate |
| DELETE | `/api/enrollments/:id` | Remove one enrollment |

All responses are JSON. Errors look like `{ "error": "message" }`.

## Data model and integrity

- **Student:** `name`, `studentId` (unique, digits), `phone`, `zip` (5 digits or ZIP+4)
- **Course:** `courseId` (unique; trimmed and stored in uppercase, so `cis 3339` is the same course as `CIS 3339`), `name`
- **Enrollment:** `student` and `course` (ObjectId references), with a unique compound index on `{ student, course }`

An enrollment can only be created if both the student and the course exist. Deleting a student or course runs `deleteMany` on the related enrollments. Duplicates are checked in the route handlers and are also blocked by unique indexes in MongoDB.
