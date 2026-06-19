# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

**IndustrIQ** — a multi-industry analysis platform. React + TypeScript frontend, Node.js/Express + SQLite backend.

## Project Structure

```
Building/
├── backend/          # Express API (TypeScript, better-sqlite3)
│   ├── src/
│   │   ├── db/       # database.ts (schema), seed.ts
│   │   ├── routes/   # industries.ts, metrics.ts, notes.ts
│   │   └── index.ts  # entry point, port 3001
│   └── data/         # SQLite file (gitignored)
└── frontend/         # Vite + React + TypeScript + Tailwind
    └── src/
        ├── pages/    # Dashboard, IndustriesList, IndustryDetail, Compare, Analytics, InviteIndustry
        ├── components/ # Sidebar, StatusBadge
        ├── api.ts    # axios API layer
        └── types/    # shared TypeScript types
```

## Running Locally

```bash
# 1. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 2. Seed sample data
cd backend && npm run seed

# 3. Start backend (port 3001)
cd backend && npm run dev

# 4. Start frontend (port 5173)
cd frontend && npm run dev
```

## Key conventions

- Backend routes all prefixed `/api/`
- Industry statuses: `invited → pending → active | inactive`
- Metrics stored per-quarter (year + quarter unique per industry)
- Frontend uses `react-router-dom` v7, Recharts for charts, Lucide for icons
