# VehiServe Frontend

React 18 + Vite + Tailwind (pure JavaScript / JSX).

## Setup

```bash
cd frontend
bun install        # or: npm install
bun run dev        # or: npm run dev
```

App runs at http://localhost:8080

## Environment

Create `.env` in this folder:

```
VITE_API_BASE_URL=http://localhost:8081/api
```

The Axios layer in `src/services/` talks to the Spring Boot backend and
falls back to localStorage when the backend is unreachable.

## IDE

Open this `frontend/` folder as its own project in **Visual Studio Code**.
The Spring Boot backend lives in the sibling `backend/` folder and is
opened separately in IntelliJ IDEA.
