# AutoEvalAI (Backend)

Built an AI-driven system to segment and evaluate handwritten exam answer sheets.
Used Mask R-CNN for precise answer-level segmentation and integrated the LLaMA 2 LLM for automated evaluation and scoring of extracted answers. Designed the pipeline to handle skew, scale, and perspective distortions, enabling accurate extraction and efficient automation of manual paper assessment.

This backend supports automated segmentation and evaluation of handwritten exam answer sheets. It provides RESTful endpoints for user authentication, class/section/exam management, answer uploads, and automated scoring workflows used by the AutoEval system.

To view the core Models Backend, visit:
https://github.com/Nithisx/Auto-Eval-ai

**For detailed, route-level documentation, inspect Api guide.txt.**

**Tech stack**

- **Runtime**: Node.js + Express (`Server.js`)
- **DB**: PostgreSQL (via `pg`) — see [Config/Config.js](Config/Config.js)
- **Auth**: JSON Web Tokens (`Utils/Jwt.js`)
- **Other**: `multer` for uploads, `helmet`, `cors`, `morgan`, validators and
  security middlewares declared in `package.json`.

**Prerequisites**

- Node.js (16+ recommended)
- PostgreSQL (for production/local DB)

**Quick start**

- Clone the repository and install dependencies:

  ```bash
  git clone https://github.com/Nithisx/Autoevalai.git
  cd Autoevalai
  npm install
  ```

- Create a `.env` file in the project root. Example environment variables:

  ```text
  PORT=4000
  DATABASE_URL=postgres://user:password@host:5432/dbname
  JWT_SECRET=your_jwt_secret_here
  JWT_EXPIRES_IN=1h
  ```

- Run the app in development mode:

  ```bash
  npm run dev
  ```

**NPM scripts**

- **dev**: `nodemon Server.js` — start server in development (`package.json`).
- **migrate**: `node ./scripts/migrate.js` — run DB migration script.
- **migrate:local**: helper to run the SQL migration against a local Postgres
  instance (see `package.json`).

**API overview**

- **Auth**: `POST /api/auth/*` — login/register and token endpoints.
- **Classes**: `GET/POST /api/classes` — manage classes.
- **Sections / Students**: `GET/POST /api/sections` — sections and student
  operations; `POST /api/sections/:sectionId/exams` to create exams.
- **Exams**: `GET/POST /api/exams` — exam management and retrieval.
- **Answers**: answer upload and retrieval endpoints registered under `/api` in
  the routes file set — see [Routes/Answerroutes.js](Routes/Answerroutes.js).
- **Teacher / Student answers**: ` /api/teacheranswers`, `/api/studentanswers`.
- **Notes**: ` /api/notes` — upload and list notes.
- **Results**: result-related endpoints are registered under `/api` routes.


