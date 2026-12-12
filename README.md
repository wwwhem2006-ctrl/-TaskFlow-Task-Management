# TaskFlow (TASK-FSD-02)

TaskFlow is a minimalist, dark-mode full-stack task management application built with HTML5, CSS3, JavaScript, Node.js, Express.js, and MongoDB (Mongoose). It extends the supplied starter skeleton (`starter-original/`) while keeping MongoDB as the authoritative persistence layer and keeping the supplied `localStorage` save/load helper synchronized after successful operations.

## Project Structure

```text
task management/
├── starter-original/   # Untouched copy of original assignment starter files
├── config/
│   └── db.js           # MongoDB connection & live status helper
├── models/
│   └── Task.js         # Mongoose Task schema (_id, text, createdAt, updatedAt)
├── routes/
│   └── tasks.js        # REST endpoints for /api/tasks
├── public/
│   ├── index.html      # TaskFlow UI built from starter index.html
│   ├── style.css       # Dark-mode responsive styles
│   └── app.js          # Frontend logic preserving save/load helpers & API sync
├── .env.example        # Environment variable template
├── .gitignore
├── package.json
├── server.js           # Express server, /api/health, static frontend & error handler
├── README.md
└── TEST-NOTE.md
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (either a local MongoDB Community Server instance or a MongoDB Atlas cluster)

## Setup Instructions

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Update `.env` as needed:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
   ```

   To use **MongoDB Atlas** instead of a local database, replace `MONGODB_URI` with your Atlas connection string:

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
   ```

   > **Note:** Never commit `.env` or expose database credentials in frontend files.

3. **Start the application:**

   - Production start:
     ```bash
     npm start
     ```
   - Development mode (auto-reload):
     ```bash
     npm run dev
     ```

4. **Open in your browser:**

   - Application URL: `http://localhost:5000`
   - Health check URL: `http://localhost:5000/api/health`

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server status and actual MongoDB connection state (`200` when connected, `503` when disconnected). |
| `GET` | `/api/tasks` | Retrieves all tasks sorted from newest to oldest. |
| `POST` | `/api/tasks` | Creates a new task after validating non-empty, non-whitespace text (max 200 chars). |
| `DELETE` | `/api/tasks/:id` | Deletes a task by MongoDB ObjectId. |

## Database Behavior

If MongoDB is unavailable or `MONGODB_URI` is invalid, the server remains reachable on `http://localhost:5000`, `/api/health` reports `database.connected: false` (`503`), the header badge displays **MongoDB Disconnected**, and task operations return clear error messages instead of faking a connected state.
