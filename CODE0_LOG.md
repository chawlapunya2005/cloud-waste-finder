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