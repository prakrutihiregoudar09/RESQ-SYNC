# RESQ-SYNC Backend API (MySQL + Sequelize)

Express.js + MySQL 8 (Sequelize ORM + `mysql2`) backend for the **RESQ-SYNC** disaster management platform.

## 1. MySQL Setup & Environment Configuration

1. Make sure **MySQL Server 8.0** is running on your Windows computer.
2. Create the `.env` file inside `RESQ-SYNC/backend/` from `.env.example`:
   ```powershell
   cd C:\Users\saral\Downloads\resq\RESQ-SYNC\backend
   Copy-Item .env.example .env
   ```
3. Open `RESQ-SYNC/backend/.env` and enter:
   - `DB_HOST=localhost`
   - `DB_PORT=3306`
   - `DB_NAME=resq_sync`
   - `DB_USER=root`
   - `DB_PASSWORD=` *(paste your MySQL password here)*
   - `JWT_SECRET=` *(generate a random secret using Node crypto)*
   - `PORT=5000`
   - `CLIENT_ORIGIN=http://localhost:5173`

> **Note:** On startup, `src/config/database.js` automatically runs `CREATE DATABASE IF NOT EXISTS resq_sync` and creates the 8 relational tables (`users`, `organisations`, `incidents`, `assistance_requests`, `request_progress_history`, `resources`, `notifications`, `coordination_tasks`) safely without dropping or overwriting existing records.

## 2. Running the Backend

```powershell
cd C:\Users\saral\Downloads\resq\RESQ-SYNC\backend
npm start
```

Optional — insert clearly labeled **demonstration data** safely (without overwriting existing records):
```powershell
npm run seed
```

## 3. Running Automated MySQL Tests

```powershell
cd C:\Users\saral\Downloads\resq\RESQ-SYNC\backend
npm test
```
*(Tests use an isolated `resq_sync_test` database configured from your `.env` MySQL credentials.)*

## 4. Health Check

Once running, open `http://localhost:5000/api/health` in your browser. You should see `{ "success": true, "status": "ok" }`.
