# Unit Converter Web App (Node.js Backend)

This repository contains my completed backend-driven web solution to the [Unit Converter](https://roadmap.sh/projects/unit-converter) challenge on roadmap.sh.

## Features
- **Zero-Dependency Node.js Server:** Built entirely using core JavaScript backend utilities (`http`, `fs`, `path`) without requiring Express or external frameworks.
- **RESTful API Endpoint:** Handles structural conversions on the server side via POST requests to `/api/convert`.
- **Dynamic Frontend Client:** Uses vanilla JS fetch requests to securely transmit input forms and receive real-time calculated transformations.

## How to Run
1. Make sure you have **Node.js** installed.
2. Place `server.js` and `index.html` together in your project folder.
3. Start the server using your terminal:
   ```bash
   node server.js
   ```
4. Open your browser and navigate to (http://localhost:3000).