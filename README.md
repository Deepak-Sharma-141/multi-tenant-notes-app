# Multi-Tenant SaaS Notes Application
    - Backend: Node.js + Express + Prisma + PostgreSQL
    - Frontend: React + Vite + Tailwind CSS
    - Features: Multi-tenant architecture, JWT auth, role-based access
    - Deployment: Ready for Vercel

A secure, scalable multi-tenant notes application built with React and Node.js.

## 🚀 Live Demo

- **Frontend:** https://deepak-notes-app-frontend.vercel.app
- **Backend API:** https://deepak-notes-app-backend.vercel.app
- **GitHub:** https://github.com/dshar/multi-tenant-notes-app

## 🔐 Test Accounts

| Email | Password | Role | Tenant |
|-------|----------|------|---------|
| admin@acme.test | password | Admin | Acme |
| user@acme.test | password | Member | Acme |
| admin@globex.test | password | Admin | Globex |
| user@globex.test | password | Member | Globex |

## ✨ Features

- ✅ Multi-tenant data isolation
- ✅ JWT authentication & authorization
- ✅ Role-based access control (Admin/Member)
- ✅ Subscription plans (Free: 3 notes, Pro: unlimited)
- ✅ Complete CRUD operations
- ✅ Responsive React UI
- ✅ Production deployment on Vercel

## 🛠️ Tech Stack

**Backend:** Node.js, Express, Prisma, PostgreSQL, JWT
**Frontend:** React, Vite, Tailwind CSS
**Database:** Neon PostgreSQL
**Deployment:** Vercel

## 🏃‍♂️ Quick Start
```bash
# Clone repository
git clone https://github.com/dshar/multi-tenant-notes-app.git
cd multi-tenant-notes-app

# Backend setup
cd backend
npm install
cp .env.example .env
# Add your DATABASE_URL and JWT_SECRET
npx prisma db push && npx prisma db seed
npm run dev

# Frontend setup (new terminal)
cd ../frontend
npm install
cp .env.example .env.local
# Add VITE_API_URL=http://localhost:3001
npm run dev

            PROJRECT STRUCTURE
notes-app/
├── .gitignore                 # Root gitignore
├── README.md                  # Project documentation
├── backend/
│   ├── .gitignore            # Backend-specific ignores
│   ├── .vercel/              # (ignored by git)
│   ├── .env                  # (ignored by git)
│   ├── src/
│   ├── prisma/
│   └── package.json
└── frontend/
    ├── .gitignore            # Frontend-specific ignores (already exists)
    ├── .vercel/              # (ignored by git)
    ├── .env.local            # (ignored by git)
    ├── src/
    ├── index.html
    └── package.json