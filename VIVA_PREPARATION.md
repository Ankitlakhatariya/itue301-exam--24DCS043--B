# MediSlot — University Practical Examination Viva Preparation (55 Q&A)

**Student**: Ankit Lakhatariya (`24DCS043`)  
**Course**: `ITUE301` — Advanced Web Development Frameworks (Set B, Batch B)  
**Project**: MediSlot — Smart Clinic Appointment Booking & Management System

---

## Complete Project Execution Flow (End-to-End Walkthrough)

1. **Startup**: `backend/server.js` loads `.env` via `dotenv`, connects Mongoose to MongoDB (`config/db.js`), attaches global `cors`, `express.json()`, and `requestLogger`, registers the `reminderListener` once on the shared `appointmentEvents` emitter, and mounts the 3 API routers under `/api/v1`.
2. **Authentication**: On `LoginPage` (`/`), a patient registers (`POST /api/v1/auth/register`) where the server hashes the password with `bcrypt` and forces `role: 'patient'`. On login (`POST /api/v1/auth/login`), the server verifies the password and returns a 1-hour JWT containing `{ id, role }`, which `AuthContext` stores in React state and `localStorage`.
3. **Doctor Browsing & Caching**: `BookAppointmentPage` (`/book`) fetches `GET /api/v1/doctors`. The controller checks `node-cache` key `doctors:all` (TTL `60s`). On `MISS`, it queries MongoDB, caches the result, and returns `X-Cache: MISS`. Subsequent requests within 60 seconds return `X-Cache: HIT`. Updating a doctor (`PATCH /api/v1/doctors/:id`) invalidates `doctors:all`.
4. **Booking & Async Reminder**: Submitting the booking form runs `authGuard` -> `authorize` -> `validateAppointment` (validating ObjectId, future UTC midnight date, allowed slot, visit type). `bookAppointment` checks doctor availability, checks for active non-cancelled slot conflicts (`409`), computes the fee on the backend (`video = 80%` rounded), saves the `Appointment`, emits `appointment-booked`, and immediately responds `201`. Meanwhile, `reminderListener` runs a 2-second async simulated SMS task without blocking the response.
5. **Tracking, Filtering & Cancellation**: `MyAppointmentsPage` (`/my-appointments`) fetches `GET /api/v1/appointments/my`, handles `401` by auto-logging out, filters appointments client-side by Status and Visit Type, and allows owner-only cancellation of `booked` slots (`PATCH /api/v1/appointments/:id/cancel`), freeing the slot.
6. **Lazy-Loaded Doctor Panel**: Visiting `/doctor` triggers `ProtectedRoute` (`requiredRole="doctor"`). Non-doctors are redirected to `/my-appointments`. Doctors trigger `React.lazy()` + `Suspense` (`"Loading doctor tools..."`) to download the separate `DoctorPanel` JS chunk on demand and advance visits forward (`booked -> checked-in -> in-consultation -> completed`).

---

## 55 Viva Questions & Answers

### React Architecture & Hooks (Q1–Q18)

1. **What is a React component?**  
   A reusable, self-contained JavaScript function (like `AppointmentCard` or `NavBar`) that accepts `props` and returns JSX describing UI.

2. **What is the difference between `props` and `state`?**  
   `props` are read-only inputs passed from parent to child (`AppointmentCard` receives `appointmentNo`, `fee`, `onCancel`), whereas `state` is mutable data managed internally by a component using `useState`.

3. **Why did we keep `AppointmentCard` presentational?**  
   Because presentational components only render UI from props and notify parents via callbacks (`onCancel(appointmentNo)`), making them reusable, easy to test, and decoupled from API logic.

4. **How does `useState` work in `BookAppointmentPage`?**  
   `useState` stores controlled form inputs (`doctor`, `date`, `timeSlot`, `visitType`) and triggers a re-render whenever the user updates an input.

5. **Why is the payable fee derived during rendering instead of stored in `useState`?**  
   Because `payableFee` is purely computed from the selected doctor's `consultationFee` and `visitType`. Storing derived values in separate state risks out-of-sync bugs and redundant renders.

6. **How does `useEffect` work in `MyAppointmentsPage`?**  
   `useEffect` runs after the component mounts (and whenever dependencies change) to asynchronously fetch `GET /api/v1/appointments/my` using the `fetch` API and update `appointments`, `loading`, and `error`.

7. **How do you prevent state updates on an unmounted component inside `useEffect`?**  
   By tracking an `isMounted` boolean flag inside `useEffect` and returning a cleanup function `() => { isMounted = false; }`.

8. **What problem does React Context API (`AuthContext`) solve?**  
   It avoids prop drilling by sharing global authentication state (`user`, `token`, `role`, `login`, `logout`) across `NavBar`, `ProtectedRoute`, and all pages.

9. **What does `useContext` do?**  
   `useContext(AuthContext)` (wrapped in our `useAuth()` hook) lets any functional component read and subscribe to the nearest `AuthProvider` value.

10. **How does `React Router DOM` prevent full-page reloads?**  
    Components like `<Link>` and `useNavigate()` use the browser History API to update the URL and swap React components in memory without requesting a new HTML document from the server.

11. **How does `ProtectedRoute` enforce authentication and role authorization?**  
    If `token` is missing, it returns `<Navigate to="/" replace />`. If `requiredRole` is set (`"doctor"`) and `role !== requiredRole`, it redirects to `/my-appointments`.

12. **How are combined Status and Visit Type filters implemented in `MyAppointmentsPage`?**  
    Using `.filter()` in memory on the already-fetched `appointments` array, checking both `statusFilter === 'All' || item.status === statusFilter` and `visitTypeFilter === 'All' || item.visitType === visitTypeFilter`, avoiding extra API calls.

13. **Why does `onCancel` pass `appointmentNo` while the backend API expects `_id`?**  
    `AppointmentCard` stays decoupled from database IDs by invoking `onCancel(appointmentNo)`; `MyAppointmentsPage` resolves the corresponding MongoDB `_id` from state before calling `PATCH /api/v1/appointments/:id/cancel`.

14. **What happens in the frontend if an API returns `401 Unauthorized`?**  
    The page immediately invokes `logout()` from `AuthContext` (clearing token/user from state and `localStorage`) and redirects the user back to `/`.

15. **What is `React.lazy()` and why did we use it on `DoctorPanel`?**  
    `React.lazy(() => import('./pages/DoctorPanel'))` enables code splitting so `DoctorPanel` is built into its own JS chunk (`DoctorPanel-CgcDaYvZ.js`, `5.90 kB`) and downloaded only when a doctor visits `/doctor`.

16. **What is the role of `<Suspense>`?**  
    `<Suspense fallback={<LoadingSpinner message="Loading doctor tools..." />}>` renders a fallback UI while the lazy-loaded `DoctorPanel` chunk is downloading over the network.

17. **What bundle size improvement did we observe after adding `React.lazy`?**  
    The initial main JS bundle dropped from `190.93 kB` (`60.29 kB` gzip) to `186.33 kB` (`59.76 kB` gzip), splitting `5.90 kB` into a separate on-demand chunk.

18. **How is the date formatted to `DD/MM/YYYY` without timezone shift bugs?**  
    Using UTC getters (`getUTCDate()`, `getUTCMonth() + 1`, `getUTCFullYear()`) because appointment dates are stored at UTC midnight in MongoDB.

---

### Node.js, Express, Middleware & REST APIs (Q19–Q32)

19. **What is Node.js and why is it suitable for MediSlot?**  
    Node.js is a single-threaded, non-blocking, event-driven JavaScript runtime built on V8—ideal for I/O-heavy REST APIs and asynchronous tasks like event-driven reminders.

20. **What is Express middleware?**  
    Functions with signature `(req, res, next)` that execute sequentially in the request-response pipeline to log requests, parse JSON, verify JWTs, check roles, validate input, or handle errors.

21. **How does `requestLogger` measure accurate response time?**  
    It records `process.hrtime.bigint()` when the request enters and attaches a listener to `res.on('finish', ...)` to compute duration in milliseconds after the response is sent.

22. **Explain the difference between `authGuard` and `authorize`.**  
    `authGuard` handles **authentication** (verifying the Bearer JWT and attaching `req.user`, returning `401` on failure). `authorize(...roles)` handles **authorization** (verifying `req.user.role` is allowed, returning `403` on failure).

23. **Why does `validateAppointment` run before the controller?**  
    To fail fast with `400 Bad Request` on invalid `ObjectId`, malformed/past dates, disallowed `timeSlot`, or invalid `visitType` before wasting database queries.

24. **How do the `404` and global `errorHandler` middleware work?**  
    Any unmatched route hits `notFound` (`404`). Any error passed via `next(err)` reaches `errorHandler(err, req, res, next)`, which maps `ValidationError` (`400`), `CastError` (`400`), duplicate key `11000` (`409`), JWT errors (`401`), and unexpected errors (`500`) without leaking stack traces in production.

25. **Why are there 8 exact REST endpoints and which Richardson Maturity Model level does MediSlot achieve?**  
    MediSlot implements **Level 2**: resource-based URIs (`/auth`, `/doctors`, `/appointments`), proper HTTP methods (`GET`, `POST`, `PATCH`), and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links.

26. **Why do we use `PATCH` instead of `PUT` for `/cancel`, `/status`, and `/doctors/:id`?**  
    Because these endpoints perform partial updates to specific fields (`status` or `isAvailable`), whereas `PUT` implies replacing the entire resource.

27. **Why must consultation fees be computed on the backend even though the UI shows a live fee?**  
    Client-side data can be tampered with via Postman or DevTools. The backend ignores any client-supplied `fee` and computes `consultationFee` (or `Math.round(consultationFee * 0.8)`) authoritatively from the `Doctor` record.

28. **Why do we force `role: 'patient'` during registration?**  
    To prevent privilege escalation attacks where an attacker sends `{"role": "doctor"}` or `{"role": "admin"}` in the `POST /api/v1/auth/register` payload.

29. **What is `bcrypt` and why use it instead of SHA-256?**  
    `bcrypt` is a slow, salted adaptive password-hashing algorithm (`saltRounds = 10`). Its built-in salt defeats rainbow tables, and its configurable work factor resists brute-force GPU cracking.

30. **What is inside our JWT payload and what is its expiry?**  
    `{ id: user._id, role: user.role }`, signed with `process.env.JWT_SECRET` and configured with `{ expiresIn: '1h' }`.

31. **Why is CORS middleware required?**  
    Because the React frontend runs on `http://localhost:5173` while the Express backend runs on `http://localhost:5000` (different origins), so browsers block cross-origin `fetch` calls unless CORS headers permit them.

32. **Why should `.env` never be committed to GitHub?**  
    `.env` contains sensitive credentials (`MONGO_URI`, `JWT_SECRET`). We commit `.env.example` as a template and list `.env` in `.gitignore`.

---

### MongoDB & Mongoose (Q33–Q43)

33. **What is the difference between MongoDB and Mongoose?**  
    MongoDB is a NoSQL document database storing BSON documents; Mongoose is an ODM (Object Data Modeling) library providing schemas, validation, hooks, refs, and query helpers for Node.js.

34. **What are the three collections in MediSlot?**  
    `User`, `Doctor`, and `Appointment`—all configured with `{ timestamps: true }` to automatically maintain `createdAt` and `updatedAt`.

35. **Why does `User.password` use `select: false`?**  
    So Mongoose automatically excludes the hashed password from normal `find()` / `findById()` queries unless `.select('+password')` is explicitly requested during login.

36. **How does `populate()` work in `GET /api/v1/appointments/my`?**  
    Mongoose joins the referenced `Doctor` document via `doctorId` (`ref: 'Doctor'`) and embeds only `name` and `specialization` into the response without storing redundant doctor names inside every appointment.

37. **Why do we store appointment dates at UTC midnight (`00:00:00.000Z`)?**  
    Normalizing all dates to UTC midnight ensures consistent date comparisons, accurate slot-conflict matching (`{ doctorId, date, timeSlot }`), and zero local-timezone off-by-one errors.

38. **What indexes are defined on `Appointment` and why?**  
    `{ doctorId: 1, date: 1, timeSlot: 1 }` speeds up slot conflict checks, and `{ patientId: 1, date: -1 }` speeds up fetching a patient's appointments sorted newest first.

39. **Does a normal compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` guarantee uniqueness of active appointments?**  
    **No.** A non-unique index only accelerates queries. Furthermore, a plain `unique: true` index would block re-booking a slot after cancellation! For DB-level protection, MongoDB needs a **partial unique index** (`partialFilterExpression: { status: { $ne: 'cancelled' } }`).

40. **How does cancellation free a slot?**  
    Cancellation sets `status = 'cancelled'` (soft cancel rather than deleting audit history). Since conflict checks filter `status: { $ne: 'cancelled' }`, the slot immediately becomes bookable again.

41. **How are appointment status transitions enforced?**  
    Using a strict lookup map (`booked -> checked-in -> in-consultation -> completed`), rejecting any backward (`completed -> booked`) or skipped (`booked -> completed`) transition with `400 Bad Request`.

42. **Why must cancelling someone else's appointment return `403` and not `404`?**  
    Because the appointment exists (`404` would be misleading), but the authenticated user (`req.user.id`) is not the resource owner (`appointment.patientId`), which is an authorization violation (`403 Forbidden`).

43. **Why does `GET /api/v1/appointments/my` sort by `{ date: -1, createdAt: -1 }`?**  
    To show the newest/upcoming appointment dates first and break ties deterministically by most recent booking time.

---

### Caching, EventEmitter & Scaling Analysis (Q44–Q55)

44. **What is `node-cache` and how is it configured in MediSlot?**  
    `node-cache` is an in-process key-value cache in Node.js memory configured with `stdTTL: 60` seconds for key `doctors:all`.

45. **What do `X-Cache: MISS` and `X-Cache: HIT` headers indicate?**  
    `MISS` means the doctor list was absent from cache and fetched from MongoDB (avg `5.60 ms`); `HIT` means it was served directly from RAM (avg `1.97 ms`).

46. **What is cache invalidation and when does it occur in MediSlot?**  
    Deleting stale cached data (`cache.del('doctors:all')`) whenever `PATCH /api/v1/doctors/:id` updates a doctor's availability or fee, so the next `GET /api/v1/doctors` fetches fresh data (`MISS`).

47. **What happens if you don't invalidate the cache when a doctor becomes unavailable?**  
    Patients would keep seeing the doctor as available for up to 60 seconds (stale read) and fail with `400` when trying to book.

48. **What is Node.js `EventEmitter`?**  
    A core `events` module class implementing the publish-subscribe pattern (`emit` / `on`) to decouple side effects from core request handlers.

49. **Why is `reminderListener` registered only once in `server.js`?**  
    Registering inside a controller or per-request handler would attach duplicate listeners on every request, causing memory leaks and multiple duplicate SMS reminders.

50. **How do we prove the SMS reminder is asynchronous and non-blocking?**  
    In server logs, `[HTTP] ... POST /api/v1/appointments | 201 | 34.03 ms` completes immediately after `[REMINDER] start`, while `[REMINDER] done` prints ~2 seconds later.

51. **Why can `findOne()` followed by `Appointment.create()` fail under concurrent load?**  
    Because of a **Time-Of-Check to Time-Of-Use (TOCTOU) race condition**: two concurrent requests can both execute `findOne()` and see `null` before either inserts, resulting in two active bookings for the same slot.

52. **What breaks when running 3 MediSlot backend instances behind a load balancer?**  
    1) Each instance has its own isolated `node-cache`, causing inconsistent cache invalidation; 2) `EventEmitter` runs locally in one process and loses pending timers on crash; 3) Concurrent bookings across instances can race past `findOne()`.

53. **How does Redis solve the multi-instance caching problem?**  
    Redis provides a single centralized, in-memory cache shared by all three backend instances, so invalidating `doctors:all` on Instance 1 immediately invalidates it for Instances 2 and 3.

54. **Why replace `EventEmitter` with RabbitMQ or Redis Streams in production?**  
    Message queues persist events outside the API process, survive server restarts, support retries/dead-letter queues, and distribute background jobs cleanly across worker services.

55. **What does "stateless backend design" mean and why does it matter for scaling?**  
    A stateless backend stores no session or mutable state in local RAM (JWT carries auth state, MongoDB stores data, Redis stores shared cache), allowing a load balancer to route any request to any instance safely.
