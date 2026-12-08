# MediSlot — Smart Clinic Appointment Booking & Management System

> **Your Health. Your Time. Your Appointment.**

---

## Student & Examination Details

| Field | Details |
|---|---|
| **University** | Charotar University of Science and Technology (CHARUSAT) |
| **Institute** | CSPIT / DEPSTAR |
| **Course** | ITUE301 — Advanced Web Development Frameworks |
| **Semester** | B.Tech Semester 5 (Academic Year 2026–27) |
| **Examination** | Open-Book Practical Examination — Set B (Batch B) |
| **Student** | Ankit Lakhatariya |
| **Roll Number** | `24DCS043` |
| **GitHub Repository** | https://github.com/Ankitlakhatariya/itue301-exam--24DCS043--B |

---

## Project Introduction & Features

**MediSlot** is a full-stack multi-speciality clinic appointment booking and management platform built with React, Node.js, Express, and MongoDB. It resolves double-booked time slots, enforces role-based access control, optimizes doctor directory reads with in-memory caching, and triggers non-blocking appointment reminders via an event-driven architecture.

### Key Features
- **Patient Authentication & Role Protection**: Secure registration (`bcrypt` hashing, forced `patient` role) and 1-hour JWT login with React `ProtectedRoute` guards.
- **Smart Appointment Booking**: Live doctor directory with availability status, allowed clinic slots (`09:00`–`12:30`), past-date rejection, server-side fee computation (`20%` discount for `video` consultations), and duplicate active-slot conflict prevention (`409 Conflict`).
- **Appointment Management**: Patient dashboard (`MyAppointmentsPage`) with summary cards, client-side combined Status + Visit Type filtering, and owner-only cancellation (`PATCH /api/v1/appointments/:id/cancel`) that frees slots immediately.
- **Lazy-Loaded Doctor Panel**: Separate Vite bundle chunk (`DoctorPanel`) loaded on demand via `React.lazy()` and `Suspense`, allowing doctors to advance visits strictly along `booked -> checked-in -> in-consultation -> completed` and toggle clinic availability.
- **In-Memory Caching (`node-cache`)**: 60-second TTL cache (`doctors:all`) with `X-Cache: HIT | MISS` headers and automatic invalidation on doctor updates.
- **Event-Driven Async Reminders**: Node.js `EventEmitter` emits `appointment-booked` so simulated 2-second SMS reminders execute asynchronously without delaying the HTTP `201` response.

---

## Strict Technology Stack

- **Frontend**: React 18, Vite 5, JavaScript (ES6+), React Router DOM, React Context API (`useState`, `useEffect`, `useContext`), `React.lazy` & `Suspense`, Fetch API, HTML5, CSS3 (CSS Variables).
- **Backend**: Node.js, Express.js, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`, `dotenv`, `cors`.
- **Database**: MongoDB & Mongoose (`User`, `Doctor`, `Appointment` collections).

---

## Folder Structure

```text
sem5AWDFexam/
├── .gitignore
├── README.md
├── 24DCS043_SetB_Report.pdf
├── VIVA_PREPARATION.md
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── components/
│       │   ├── AppointmentCard.jsx
│       │   ├── DoctorCard.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── NavBar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   └── StatusBadge.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── BookAppointmentPage.jsx
│       │   ├── DoctorPanel.jsx
│       │   ├── LoginPage.jsx
│       │   └── MyAppointmentsPage.jsx
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── backend/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── appointmentController.js
    │   ├── authController.js
    │   └── doctorController.js
    ├── events/
    │   └── appointmentEvents.js
    ├── listeners/
    │   └── reminderListener.js
    ├── middleware/
    │   ├── authGuard.js
    │   ├── authorize.js
    │   ├── errorHandler.js
    │   ├── notFound.js
    │   ├── requestLogger.js
    │   └── validateAppointment.js
    ├── models/
    │   ├── Appointment.js
    │   ├── Doctor.js
    │   └── User.js
    ├── routes/
    │   ├── appointmentRoutes.js
    │   ├── authRoutes.js
    │   └── doctorRoutes.js
    ├── seed/
    │   └── seedDoctors.js
    └── utils/
        ├── cache.js
        └── generateAppointmentNo.js
```

---

## System Architecture

```text
React Frontend (Vite SPA + AuthContext + React.lazy DoctorPanel)
      │
      │ Fetch API (JSON + Authorization: Bearer <JWT>)
      ▼
Express REST API (/api/v1)
      │
      ├── requestLogger (res.on('finish') timing)
      ├── authGuard (JWT verification -> req.user = { id, role })
      ├── authorize(...roles) (403 Role Guard)
      └── validateAppointment (ObjectId, UTC date, slot, visitType -> 400)
      │
      ▼
Controllers ──► node-cache (doctors:all, TTL=60s)
      │
      ├──► Mongoose Models (User, Doctor, Appointment) ──► MongoDB
      │
      └──► EventEmitter ('appointment-booked') ──► reminderListener (2s async SMS)
```

---

## MongoDB Setup (Local & Atlas)

### Option 1: Local MongoDB
1. Install and start MongoDB Community Server (listening on `127.0.0.1:27017`).
2. Set in `backend/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   ```
3. Inspect collections (`users`, `doctors`, `appointments`) in **MongoDB Compass** using `mongodb://127.0.0.1:27017/medislot`.

### Option 2: MongoDB Atlas
1. Create a free M0 cluster in MongoDB Atlas, add a database user, and whitelist your IP address (`0.0.0.0/0` for development).
2. Copy the SRV connection string and set it in `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority
   ```

---

## Installation & Run Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run seed
npm start
```
Demo credentials created by `npm run seed`:
- **Doctor**: `doctor@medislot.com` / `Doctor@123`
- **Patient**: `patient@medislot.com` / `Patient@123`

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```
Open `http://localhost:5173` in Chrome.

---

## Environment Configuration

**`backend/.env.example`**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret_key_at_least_32_chars
NODE_ENV=development
```

**`frontend/.env.example`**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

> Never commit `.env` files to Git. `.gitignore` excludes all `.env` files.

---

## API Documentation (8 Endpoints)

| # | Method | Endpoint | Auth / Role | Purpose |
|---|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register patient (forces `role: 'patient'`, hashes password) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue 1-hour JWT |
| 3 | `GET` | `/api/v1/doctors` | Public | List doctors with `node-cache` (`X-Cache: HIT \| MISS`) |
| 4 | `PATCH` | `/api/v1/doctors/:id` | `doctor`, `admin` | Update availability/fee and invalidate `doctors:all` |
| 5 | `POST` | `/api/v1/appointments` | `patient`, `doctor`, `admin` | Validate input, prevent conflicts (`409`), compute fee, emit reminder |
| 6 | `GET` | `/api/v1/appointments/my` | Authenticated | List user's appointments sorted newest first |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Owner (`patientId`) | Cancel `booked` appointment and free slot |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | `doctor`, `admin` | Advance status: `booked -> checked-in -> in-consultation -> completed` |

### Richardson Maturity Model
The MediSlot REST API implements **Level 2** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/auth`, `/doctors`, `/appointments`), uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`), and returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls (Level 3).

---

## Bundle Size Comparison (`React.lazy` & `Suspense`)

Measured directly using `npm run build` (`vite v5.4.11`):

| Build Configuration | Main JS Bundle | Gzipped Main JS | Separate `DoctorPanel` Chunk | Total Modules |
|---|---|---|---|---|
| **Before Lazy Loading** (static import) | `190.93 kB` (`index-eYN_bpZ2.js`) | `60.29 kB` | None (bundled into main JS) | 45 modules |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `186.33 kB` (`index-KKkcheMk.js`) | `59.76 kB` | `5.90 kB` (`DoctorPanel-CgcDaYvZ.js`, `2.08 kB` gzip) | 46 modules |

- Main JS bundle decreased by **`4.60 kB`** (`2.41%`) on initial page load because `DoctorPanel` code is split into its own chunk (`DoctorPanel-CgcDaYvZ.js`) and downloaded only when a doctor navigates to `/doctor`.

---

## Cache Performance Measurements (`node-cache`)

Measured against the live Express server + MongoDB (`GET /api/v1/doctors`, `TTL = 60s`):

| Request | 1 | 2 | 3 | Average |
|---|---|---|---|---|
| **MISS** (MongoDB query + cache write) | `6.01 ms` | `6.16 ms` | `4.62 ms` | **`5.60 ms`** |
| **HIT** (In-memory `node-cache` read) | `2.45 ms` | `1.82 ms` | `1.64 ms` | **`1.97 ms`** |

**Explanation**: Cache `HIT` responses are roughly **2.84x faster** (`1.97 ms` vs `5.60 ms`) because `node-cache` returns the serialized doctor list directly from Node.js process RAM, completely bypassing Mongoose query parsing, TCP loopback communication, and MongoDB disk/index reads. On remote cloud databases like MongoDB Atlas, this speedup is even larger (often tens of milliseconds saved per request).

---

## Event-Driven Asynchronous Processing (`EventEmitter`)

When `POST /api/v1/appointments` saves a booking, `appointmentController.js` calls:
```js
appointmentEvents.emit('appointment-booked', { appointmentNo, doctorName, date, timeSlot });
```
The listener in `backend/listeners/reminderListener.js` logs `[REMINDER] start` immediately and schedules a 2-second `setTimeout` to simulate an external SMS gateway. Because `setTimeout` is non-blocking on the Node.js event loop, Express immediately sends HTTP `201` and `requestLogger` logs completion **~2 seconds before** `[REMINDER] done`:

```text
[REMINDER] start | 2026-12-08T08:23:43.015Z | Appointment: MS-20261209-C02B5A | Doctor: Dr. Aarav Sharma | Slot: 09/12/2026 09:00
[HTTP] 2026-12-08T08:23:43.017Z | POST /api/v1/appointments | 201 | 34.03 ms
...
[REMINDER] done  | 2026-12-08T08:23:45.029Z | Simulated SMS reminder sent for MS-20261209-C02B5A (Dr. Aarav Sharma at 09:00)
```

---

## Concurrency & Scaling Analysis (3 Backend Instances Behind Load Balancer)

In a single-instance setup, `findOne()` followed by `Appointment.create()` works sequentially for isolated requests, and the compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` only speeds up lookups—it does **not** prevent duplicate non-cancelled bookings under concurrency. If three Express instances sit behind a load balancer:
1. **`node-cache` is per-process**: Instance A invalidating `doctors:all` leaves stale cached data on Instances B and C until their 60s TTL expires.
2. **`EventEmitter` is local**: Listeners only run inside the instance that handled the `POST` request, and in-flight `setTimeout` jobs are lost if that instance restarts.
3. **Race Condition (TOCTOU)**: Two simultaneous `POST` requests hitting Instances A and B can both observe `findOne() === null` before either inserts, resulting in double-booked slots.

**Production Recommendations**:
- Replace `node-cache` with a shared **Redis** cache so invalidations apply cluster-wide.
- Replace in-process `EventEmitter` + `setTimeout` with a durable message broker (**RabbitMQ** or **Redis Streams** / BullMQ) for guaranteed background reminder delivery.
- Enforce **database-level atomic reservation** via a **partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`) or MongoDB transactions so concurrent writes safely fail with duplicate-key `409 Conflict` while keeping all backend API instances **stateless**.

---

## API Testing Summary (Postman / QA Verified)

All 21 scenarios below were executed and verified against the live Express + MongoDB backend:

| # | Test Case | Method & URL | Expected Status | Verified |
|---|---|---|---|---|
| 1 | Register patient (role forced to `patient`) | `POST /api/v1/auth/register` | `201` | Pass |
| 2 | Wrong password login | `POST /api/v1/auth/login` | `401` | Pass |
| 3 | Valid patient login (JWT issued) | `POST /api/v1/auth/login` | `200` | Pass |
| 4 | Valid doctor login | `POST /api/v1/auth/login` | `200` | Pass |
| 5 | Missing Bearer token | `GET /api/v1/appointments/my` | `401` | Pass |
| 6 | Invalid / malformed JWT | `GET /api/v1/appointments/my` | `401` | Pass |
| 7 | Patient accessing doctor route | `PATCH /api/v1/doctors/:id` | `403` | Pass |
| 8 | Get doctors (`X-Cache: MISS`) | `GET /api/v1/doctors` | `200` | Pass |
| 9 | Get doctors (`X-Cache: HIT`) | `GET /api/v1/doctors` | `200` | Pass |
| 10 | Cache invalidation (`PATCH` -> `MISS`) | `PATCH /api/v1/doctors/:id` | `200` | Pass |
| 11 | Book unavailable doctor | `POST /api/v1/appointments` | `400` | Pass |
| 12 | Book past date | `POST /api/v1/appointments` | `400` | Pass |
| 13 | Book invalid time slot (`15:00`) | `POST /api/v1/appointments` | `400` | Pass |
| 14 | Successful in-person booking | `POST /api/v1/appointments` | `201` | Pass |
| 15 | Duplicate slot booking | `POST /api/v1/appointments` | `409` | Pass |
| 16 | Video consultation booking (20% off) | `POST /api/v1/appointments` | `201` | Pass |
| 17 | Get my appointments | `GET /api/v1/appointments/my` | `200` | Pass |
| 18 | Unauthorized cancel (other patient) | `PATCH /api/v1/appointments/:id/cancel` | `403` | Pass |
| 19 | Valid cancel & slot freed for rebook | `PATCH /api/v1/appointments/:id/cancel` | `200` | Pass |
| 20 | Invalid skipped status transition | `PATCH /api/v1/appointments/:id/status` | `400` | Pass |
| 21 | Valid forward flow (`booked -> completed`) | `PATCH /api/v1/appointments/:id/status` | `200` | Pass |

---

## Required Practical Exam Screenshots Checklist

Capture and attach the following live screenshots in `24DCS043_SetB_Report.pdf` during your practical demo:
1. `MyAppointmentsPage` displaying appointment cards, `VIDEO` badge, status badges, and combined filters.
2. Postman `POST /api/v1/appointments` returning `201 Created` with `appointmentNo`.
3. Postman duplicate slot booking returning `409 Conflict`.
4. Chrome DevTools Network / Vite build showing `DoctorPanel` separate JS chunk (`DoctorPanel-*.js`).
5. Chrome DevTools Network tab throttled to **Slow 3G** loading `/doctor` chunk on demand.
6. Postman headers showing `X-Cache: MISS` vs `X-Cache: HIT` on `GET /api/v1/doctors`.
7. Backend terminal showing `[HTTP] ... POST /api/v1/appointments | 201` logged before `[REMINDER] done`.
8. MongoDB Compass showing saved `Appointment` document in `medislot.appointments`.
