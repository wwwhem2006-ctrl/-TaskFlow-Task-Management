# Test Note — TaskFlow (TASK-FSD-02)

## Environment & Database Status

- **Application URL:** `http://localhost:5000`
- **Health Check URL:** `http://localhost:5000/api/health`
- **Node.js / npm:** `v24.14.0` / `11.9.0`
- **MongoDB Status During Testing:** **Unavailable / Disconnected** (`connect ECONNREFUSED 127.0.0.1:27017`). Local `mongod`/`mongosh` are not installed on this machine, and the Docker Desktop Linux engine pipe is not running. Per assignment requirements, the application reports this real disconnected state rather than faking a connection.

## Test Results (Dummy Data)

| # | Test Case | Status | Observed Result |
| --- | --- | --- | --- |
| 1 | Add a valid task | **Blocked (DB unavailable)** | Submitting `"Sample dummy task"` sent `POST /api/tasks` and received `503 Service Unavailable` (`"Database is not connected. Verify MongoDB is running and MONGODB_URI is configured."`). Cannot persist to MongoDB until a local or Atlas instance is connected. |
| 2 | Add multiple tasks | **Blocked (DB unavailable)** | Requires an active MongoDB connection. |
| 3 | Attempt to add an empty task | **Passed** | Browser UI blocked submission and displayed `"Task cannot be empty or whitespace-only."` Direct `POST /api/tasks` with `{"text":""}` returned HTTP `400`. |
| 4 | Attempt to add a whitespace-only task | **Passed** | Submitting `"   "` via Enter / Add Task in the browser displayed `"Task cannot be empty or whitespace-only."` Direct `POST /api/tasks` with `{"text":"   "}` returned HTTP `400`. |
| 5 | Refresh browser and verify tasks remain | **Blocked (DB unavailable)** | On page load, `GET /api/tasks` ran and returned HTTP `503`, displaying the database unavailable error rather than stale local tasks. Full round-trip refresh persistence requires an active MongoDB connection. |
| 6 | Delete a task | **Blocked (DB unavailable)** | Requires saved tasks in MongoDB. (`DELETE /api/tasks/bad-id` was verified to return HTTP `400` `{"error":"Invalid task ID format."}`.) |
| 7 | Refresh again and verify deleted tasks do not return | **Blocked (DB unavailable)** | Requires an active MongoDB connection. |
| 8 | Verify task records exist in MongoDB | **Blocked (DB unavailable)** | Requires an active MongoDB connection (`mongosh` or Atlas Data Explorer). |
| 9 | Verify responsive design | **Passed** | Verified in headless browser at mobile (`375x812`) and desktop (`1280x800`): on mobile the input and `Add Task` button stacked cleanly vertically (`301.6px` wide inside `343.2px` cards) with no horizontal overflow; on desktop they aligned inline (`519px` input + `107.4px` button). |
| 10 | Test database connection failure handling | **Passed** | Express stayed online on `http://localhost:5000`; `GET /api/health` returned HTTP `503` with `database.connected: false`; UI header badge displayed **MongoDB Disconnected**; `GET /api/tasks` and `POST /api/tasks` displayed clear error messages without crashing or leaking credentials. |

## Changes Made

1. **Preserved untouched starter pack:** Copied all original files from `starter.zip` into `starter-original/`.
2. **Backend (`server.js`, `config/db.js`, `models/Task.js`, `routes/tasks.js`):**
   - Created a Mongoose `Task` schema with `text` (required, trimmed, 1–200 characters) and automatic `createdAt` / `updatedAt` timestamps.
   - Implemented `GET /api/health`, `GET /api/tasks`, `POST /api/tasks`, and `DELETE /api/tasks/:id` with input validation, ObjectId validation, centralized async error handling, and sanitized database status reporting.
   - Configured Express to serve `public/` so frontend and backend run from `http://localhost:5000`.
3. **Frontend (`public/index.html`, `public/style.css`, `public/app.js`):**
   - Built upon the starter HTML (`#form`, `#text`, `#list`, `#message`) and JavaScript (`load`, `save`, `render`, `textContent` rendering) to add the TaskFlow dark-mode interface (`#0F172A`, `#1E293B`, `#6366F1`, `#F8FAFC`, `#94A3B8`, `#EF4444`), task counter, empty state, live DB status badge, and REST API synchronization.

## One Thing Learned

Ordering validation middleware/checks before database readiness checks in REST endpoints ensures invalid requests (such as empty or whitespace-only task payloads) consistently return `400 Bad Request` even when the database is offline, while keeping `save()` in the frontend synchronized only after confirmed API successes prevents deleted or failed tasks from lingering in `localStorage`.

## Assignment Checklist Status (`PASS-CHECKLIST.md`)

- [x] Connect the Add button or form to add nonblank text (UI + `POST /api/tasks` validation verified; DB write awaits MongoDB connection).
- [x] Add a Delete action for each task (UI delete handler + `DELETE /api/tasks/:id` implemented; live delete awaits MongoDB connection).
- [x] Use the supplied save/load helper after changes (`load()` and `save()` preserved in `public/app.js` and invoked around API sync, additions, and deletions).
- [ ] Refresh and show that saved tasks return (**Pending live MongoDB instance** — code implemented, awaiting local MongoDB or MongoDB Atlas URI in `.env`).
