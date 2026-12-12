# Code0 Usage Log

## Entry 1: Understanding the "Add server" flow
- **Date:** 13 Dec 2026
- **What I asked Code0:** Explain step by step what happens when a user clicks "Add server" on the Servers page, from the React form to MongoDB and back. Read only, no file changes.
- **What it gave me:** A trace through Servers.jsx (handleSubmit), client.js (axios), app.js, serverRoutes.js, serverController.js (createServer), Server.js (schema), and the refetch with loadServers().
- **What I accepted or rejected:** I accepted the main flow. It did not mention express.json() and cors() in app.js, and it only described the success case, not what happens when validation fails.
- **What I checked myself:** I opened Servers.jsx, serverRoutes.js, serverController.js and app.js and confirmed that each step it described exists in the code.
- **Final outcome:** I understand how data moves from the form to the database and back.


## Entry 2: Bug review of recommendationController.js
- **Date:** 13 Dec 2026
- **What I asked Code0:** Ask the Bug Hunter to review recommendationController.js for bugs or inefficiencies. Report only, no file changes.
- **What it gave me:** Two findings. (1) A race condition in runAnalysis: it checks whether a recommendation exists and then creates one, so two analyses at the same moment can collide on the unique index. (2) Accepted and Ignored recommendations are never refreshed, so their server name and numbers can become outdated.
- **What I accepted or rejected:** I accepted finding 1 and fixed it with a try/catch that ignores the duplicate-key error (code 11000). I did not use its suggested single "save if new, update if exists" operation, because my fix is smaller and I can explain it. I rejected finding 2 as a bug: leaving a decided recommendation unchanged is intentional, so I will list it as a known limitation in the README. Code0 did not mention that the loop runs one database query per server; I will list that as a limitation too.
- **What I checked myself:** I opened the file and confirmed the check-then-create pattern. After the change I ran npm test (all tests passed) and clicked Run analysis in the app, which still worked.
- **Final outcome:** The analysis no longer fails with a database error if two runs overlap, and I understand the trade-offs of the other two points.


## Entry 3: Security review of the backend
- **Date:** 13 Dec 2026
- **What I asked Code0:** Ask the Security Reviewer to review the backend and rate each finding. Report only, no file changes.
- **What it gave me:** Six findings: no authentication (High); CORS open to every origin and no rate limiting (Medium); raw errors logged, no HTTPS and listening on all interfaces, default port and no check for a missing MONGO_URI (Low). It also listed what looked fine, such as no hardcoded secrets and no injection risk.
- **What I accepted or rejected:** I accepted the CORS finding and restricted the origin to my frontend address (configurable with CLIENT_URL). I accepted the missing-MONGO_URI finding and added a clear error message. I did not add authentication or rate limiting because they are larger features; I listed them as known limitations in the README. I treated the HTTPS, logging, interface and port findings as production concerns outside the scope of this project. The review said no .env exists, but I have one locally; it is ignored by Git, so I think it only looked at tracked files.
- **What I checked myself:** I sent a request with a fake Origin header and confirmed that the response now allows only http://localhost:5173 instead of any origin. I restarted the backend, ran npm test, and clicked through the app to confirm that it still loads data.
- **Final outcome:** The API can no longer be called from other websites in a browser, and I can explain which security problems remain and why.

