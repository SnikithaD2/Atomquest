# AtomQuest — Goal Setting & Tracking Portal

A full-stack goal management portal with Employee, Manager, and Admin roles.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Auth + Database | Supabase (PostgreSQL) |
| Routing | React Router v6 |
| Hosting (Frontend) | Vercel (recommended) |
| Hosting (DB/Auth) | Supabase (managed) |

---

## 🚀 Quick Setup (30 minutes)

### Step 1 — Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name (e.g. `atomquest`), set a database password, pick a region
3. Wait ~2 min for it to spin up

### Step 2 — Run the Database Schema

1. In Supabase → **SQL Editor** → **New Query**
2. Paste the entire contents of `supabase_schema.sql`
3. Click **Run**

### Step 3 — Create Demo Users

In Supabase → **Authentication** → **Users** → **Add User**:

| Email | Password | Role |
|-------|----------|------|
| `employee@demo.com` | `Demo1234!` | employee |
| `manager@demo.com` | `Demo1234!` | manager |
| `admin@demo.com` | `Demo1234!` | admin |

After creating each user, copy their UUID from the user list.

Then run this SQL (replace the UUIDs):

```sql
insert into public.profiles (id, name, role, dept, initials) values
  ('<employee-uuid>', 'Priya Sharma', 'employee', 'Engineering', 'PS'),
  ('<manager-uuid>',  'Arjun Mehta',  'manager',  'Engineering', 'AM'),
  ('<admin-uuid>',    'Rekha Nair',   'admin',    'HR',          'RN');

-- Link employee to manager
update public.profiles 
set manager_id = '<manager-uuid>' 
where id = '<employee-uuid>';
```

### Step 4 — Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Get these from: Supabase → **Settings** → **API**

### Step 5 — Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 — you should see the login page.

---

## 📁 Project Structure

```
atomquest/
├── src/
│   ├── context/
│   │   └── AuthContext.jsx      # Auth state (login, logout, session)
│   ├── hooks/
│   │   └── useGoals.js          # All Supabase CRUD operations
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   └── UI.jsx               # Shared UI components + utils
│   ├── pages/
│   │   ├── LoginPage.jsx        # Login with role selector
│   │   ├── DashboardPage.jsx    # Role-specific dashboards
│   │   ├── MyGoalsPage.jsx      # Employee goal management
│   │   ├── GoalPages.jsx        # Achievements, Approvals, Check-ins, Team
│   │   └── AdminPages.jsx       # All Goals, Shared, Reports, Audit, Cycles
│   ├── lib/
│   │   └── supabase.js          # Supabase client
│   ├── App.jsx                  # Root app + page routing
│   ├── main.jsx                 # React entry point
│   └── styles.css               # Global styles
├── supabase_schema.sql          # Database schema (run this first)
├── .env.local.example           # Environment template
└── vite.config.js
```

---

## 🚢 Deploy to Production

### Frontend → Vercel (Free)

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) and add environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Database → Already hosted on Supabase ✅

No extra steps needed — Supabase is a managed cloud database.

---

## 🔐 How Authentication Works

1. User picks a role on login page → fills email/password
2. Supabase Auth validates credentials and returns a JWT session
3. `AuthContext` stores the session + fetches the user's profile from `public.profiles`
4. The profile's `role` field drives what pages/data the user can see
5. Row Level Security (RLS) on Supabase ensures users can only query their own data

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| `profiles` | Extends auth users with name, role, dept, manager |
| `goals` | All goals with status, UoM, target, weightage |
| `achievements` | Quarterly actual values per goal |
| `check_ins` | Manager quarterly check-in comments |
| `audit_log` | Immutable record of all goal changes |

---

## Adding Real Employees

For each new employee:
1. Create them in Supabase Auth → Users
2. Insert a row into `profiles` with their UUID and correct `manager_id`
3. They can now log in and see their goals

---

## Customising

- **Thrust Areas**: Edit `THRUST_AREAS` in `src/components/UI.jsx`
- **UoM Types**: Edit `UOM_TYPES` in `src/components/UI.jsx`  
- **Cycle year**: Change `CURRENT_CYCLE` in `src/components/UI.jsx`
- **Branding**: Update logo/name in `Sidebar.jsx` and `LoginPage.jsx`
