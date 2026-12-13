# Cloud Waste Finder

A small MERN web app that helps a team find cloud servers that are wasting money. It looks at each server's monthly cost and average CPU usage, flags the servers that are idle or oversized, suggests what to do about each one, and tracks which suggestions the team accepted or ignored.

Built as the practical assessment for the Software Developer Intern role at Frigga Cloud Labs. The idea is inspired by the cloud-cost problem that DevOps tools deal with. It is a small independent implementation and not a copy of any Frigga product.

## The problem

Companies often pay for cloud servers that nobody uses, or that are much bigger than they need to be. These costs usually go unnoticed. This app makes them visible and puts a rupee amount on them.

## Features

- **Server inventory:** add, edit and delete servers (name, team, monthly cost in ₹, average CPU %), with validation and clear error messages.
- **Waste detection:** one click on "Run analysis" checks every server against simple rules.
- **Recommendations:** each problem server gets one recommendation with a suggested action and an estimated monthly saving.
- **Decision tracking:** a recommendation can be Accepted, Ignored, or moved back to Pending with Undo. Decisions are kept when the analysis is run again.
- **Dashboard:** total monthly cost, potential savings (still pending), savings accepted so far, server counts by health, and cost per team.
- **Search and filters** on the Servers page (by name or team, and by health: Idle, Oversized, Healthy).
- **Dashboard chart:** monthly cost per team as a bar chart, with each team's share of the total spend.
- **Light and dark theme** toggle.
- **Filters** on the recommendations page (All / Pending / Accepted / Ignored).
- **Seed script** that loads 8 sample servers for a quick demo.

The app only records advice and decisions. It never changes real cloud infrastructure.

## How the rules work

| Average CPU | Label | Suggestion | Estimated saving |
|---|---|---|---|
| Below 5% | Idle | Shut it down | 100% of monthly cost |
| 5% to below 20% | Oversized | Switch to a smaller server | 50% of monthly cost |
| 20% or more | Healthy | No action | none |

The thresholds and the 50% figure live in `backend/src/config/analysisRules.js`. The savings are simplified estimates, not real cloud pricing.

## Tech stack

- **MongoDB** (Atlas) with **Mongoose**
- **Express.js** and **Node.js**
- **React** (Vite), React Router, Axios, Recharts
- **Jest** and **Supertest** for tests
- dotenv, cors, nodemon

## Architecture

```
React (Vite, port 5173)
        |  HTTP / JSON (Axios)
        v
Express API (port 5000)
  routes -> controllers -> services / models
        |
        v
MongoDB Atlas (servers, recommendations)
```

- **Routes** map URLs to controller functions.
- **Controllers** handle requests and responses.
- **Services** hold the business rules (`analysisService.js` is a plain function with no database code, so it is easy to test).
- **Models** define the data and its validation (Mongoose schemas).
- **Middleware** handles errors in one place (validation errors and bad IDs become clear 400 responses).

### Data model

- **Server:** name, team, monthlyCost (>= 0), avgCpu (0 to 100), timestamps.
- **Recommendation:** server (reference, unique), serverName, label (Idle or Oversized), action, estimatedSaving, status (Pending, Accepted or Ignored), timestamps.

### Project structure

```
cloud-waste-finder/
├── backend/
│   ├── src/
│   │   ├── config/        db.js, analysisRules.js
│   │   ├── controllers/   server, recommendation, summary
│   │   ├── middleware/    errorHandler.js
│   │   ├── models/        Server.js, Recommendation.js
│   │   ├── routes/        server, recommendation, summary
│   │   ├── services/      analysisService.js
│   │   ├── utils/         asyncHandler.js
│   │   ├── app.js         Express app (no listening)
│   │   ├── server.js      starts the server
│   │   └── seed.js        sample data
│   └── tests/             analysisService.test.js, api.test.js
├── frontend/
│   └── src/
│       ├── api/           client.js (Axios instance)
│       ├── components/    Navbar.jsx
│       └── pages/         Dashboard, Servers, Recommendations
├── docs/screenshots/
└── CODE0_LOG.md
```

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/servers` | List servers (each includes a computed `health`) |
| POST | `/api/servers` | Add a server |
| GET | `/api/servers/:id` | Get one server |
| PUT | `/api/servers/:id` | Edit a server |
| DELETE | `/api/servers/:id` | Delete a server and its recommendation |
| POST | `/api/recommendations/analyze` | Run the analysis |
| GET | `/api/recommendations` | List recommendations (optional `?status=`) |
| PATCH | `/api/recommendations/:id` | Set status to Pending, Accepted or Ignored |
| GET | `/api/summary` | Numbers for the dashboard |

Errors return JSON: `400` with an `errors` list for validation problems, `404` for unknown routes or IDs, and `500` for unexpected failures.

## Setup and installation

You need a recent version of Node.js (developed with v24) and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/chawlapunya2005/cloud-waste-finder.git
cd cloud-waste-finder
```

**Backend**

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` (on Windows: `copy .env.example .env`) and fill in your values:

```
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/cloudwastefinder?retryWrites=true&w=majority
```

In Atlas, create a database user and allow your IP address under Network Access.

**Frontend**

```bash
cd ../frontend
npm install
```

The frontend works without a `.env` file. To point it at a different API, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Running the application

Open two terminals.

```bash
# Terminal 1
cd backend
npm run seed     # optional: loads 8 sample servers (this deletes existing data)
npm run dev      # API on http://localhost:5000
```

```bash
# Terminal 2
cd frontend
npm run dev      # app on http://localhost:5173
```

Open http://localhost:5173, add servers or use the seeded ones, then open **Recommendations** and click **Run analysis**.

**Troubleshooting:** if you see `querySrv ... ENOTFOUND` or `EBADRESP`, your network is blocking the DNS lookup that `mongodb+srv://` needs. Use the standard `mongodb://` connection string from Atlas (Connect, Drivers, Node.js 2.2.12 or later) instead.

## Screenshots

**Dashboard**

![Dashboard](docs/screenshots/Dashboard.jpeg)

**Servers**

![Servers](docs/screenshots/servers.jpeg)

**Recommendations**

![Recommendations](docs/screenshots/Recommendations.jpeg)

## Testing

Automated tests (Jest and Supertest), run with `cd backend && npm test`:

- **12 tests pass.**
- 7 unit tests for the analysis rules, including the boundaries (exactly 5% is Oversized, exactly 20% is Healthy), rounding, and custom rules.
- 5 API tests: health check, unknown route returns 404, and validation errors (CPU above 100, negative cost, empty body returns one error per missing field).

The validation tests never save data, because Mongoose rejects invalid input before it reaches the database.

Manual workflows tested in the browser and with Thunder Client:

- Adding and deleting servers, and seeing the health badge for each one.
- Running the analysis, then accepting, ignoring and undoing recommendations, and checking that the dashboard totals change.
- Sending an invalid status to the PATCH route returns a 400 with a clear message.

## Known limitations

- **No login or user accounts.** Every endpoint is public. Fine for a local demo, but a real deployment needs authentication.
- **No rate limiting.** CORS is restricted to the frontend origin, but the API can still be called repeatedly.
- **Data is entered by hand.** The app does not connect to AWS, GCP or Azure.
- **Savings are estimates.** They use fixed rules (100% for Idle, 50% for Oversized), not real pricing.
- **Decided recommendations are not refreshed.** If a server changes after you accept or ignore its recommendation, the old name and numbers stay. This was a deliberate choice, so the app does not undo user decisions.
- **Deleting a server deletes its recommendation,** so any "saved so far" amount from that server disappears.
- **The analysis does one database query per server.** Fine for small data, slow for thousands of servers.
- **No pagination** on the lists.
- **Tests cover the rules and validation, not full database workflows.** There are no integration tests against a real test database.
- **The frontend has no automated tests.**

## AI development experience (Code0)

I used the Code0 (CodeZero) VS Code extension to understand, review and test the code. I worked in a mode where it asks before changing files, and for all three tasks below I told it to report findings only. Code0's Copilot provider was not available on my machine (the Copilot CLI is not installed), so I used Code0 with free models through OpenRouter. The full log with my questions and notes is in [CODE0_LOG.md](CODE0_LOG.md).

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | Understand the "Add server" flow | Traced the request from the React form to MongoDB and back, naming each file and function | Opened the files it named and followed the path. It left out `express.json()` and `cors()` in `app.js` and only described the success case, not validation failures | I can explain how data moves through the app |
| 2 | Bug review of `recommendationController.js` | The Bug Hunter found a race: two analyses at the same moment could collide on the unique index. It also noted that decided recommendations are never refreshed | Confirmed the check-then-create pattern in the code. After my fix I ran `npm test` and clicked "Run analysis" | I fixed the race by ignoring the duplicate-key error (code 11000). I kept the second point as intentional behaviour and listed it as a limitation |
| 3 | Security review of the backend | The Security Reviewer rated six findings, with missing authentication as the highest | Checked the CORS response header after the change, restarted the backend, and re-ran the tests | I restricted CORS to the frontend origin (configurable with `CLIENT_URL`) and added a clear error when `MONGO_URI` is missing. Authentication and rate limiting are listed as limitations |

I did not apply Code0's suggestions blindly. For task 2 I used a smaller fix than the one it proposed, because I could explain it, and I treated one finding as intended behaviour instead of a bug.

## Author

Punya Chawla