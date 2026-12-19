# Personal Expense Tracker

A full-stack personal finance web application for recording income and expenses, organising categories, tracking monthly budgets, and reviewing spending insights in **UGX (Ugandan Shillings)**.

## Tech Stack
- **Frontend:** React.js + CSS (Cascading Style Sheets) + Vite
- **Backend:** Java + Spring Boot (REST API — Representational State Transfer Application Programming Interface)
- **Database:** MySQL (My Structured Query Language)
- **Security:** Spring Security + BCrypt password hashing + JWT (JSON Web Token)

## Architecture Flow
```text
React.js UI ──► REST API (Controllers) ──► Business Logic (Services) ──► JPA Repositories ──► MySQL
```

## Project Structure
- `database/schema.sql` — MySQL tables (`users`, `categories`, `transactions`, `budgets`)
- `backend/` — Spring Boot server (`http://localhost:8080`)
- `frontend/` — React web interface (`http://localhost:5173`)

## How to Run Locally
1. **Start MySQL** in XAMPP Control Panel (and run `database/schema.sql` once if setting up fresh).
2. **Start the Backend:**
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
3. **Start the Frontend:**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
4. Open **http://localhost:5173** in your browser.

Ignore this line i was just practicing a pull request
