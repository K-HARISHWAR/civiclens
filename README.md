# CivicLens

An AI-powered hyperlocal civic issue reporting platform built for the 5-day hackathon.

## Problem Statement
Citizens often encounter civic issues like potholes, garbage piles, and broken streetlights but find the reporting process tedious or unclear on which department to contact. Authorities struggle to prioritize and categorize these unstructured reports efficiently.

## Solution Overview
CivicLens allows citizens to simply upload a photo of a civic issue. Using Google's Gemini AI, the app automatically identifies the issue category, assesses severity, suggests the recommended municipal department, and provides an instant safety tip to the citizen. This structured data is then mapped and presented to administrators on a dashboard for tracking and resolution.

## Features
- **Smart Issue Reporting:** AI-powered image analysis (Gemini 3.5 Flash) to auto-fill report details.
- **Geolocation:** Automatically tags reports with precise coordinates using browser geolocation or reverse geocoding.
- **Community Verification:** Citizens can "upvote" or verify other reports to escalate priority.
- **Interactive Map:** A real-time Leaflet map displaying all reported issues with color-coded status and severity markers.
- **Admin Dashboard:** A centralized control panel for municipal authorities to track, filter, and update the status of issues.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS v4, React Router, React Leaflet, Axios, Supabase JS Client.
- **Backend**: Node.js, Express, Multer, @google/genai, CORS, Dotenv.
- **Database/Auth**: Supabase Authentication, PostgreSQL, & Supabase Storage.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- NPM
- A Google Gemini API Key
- A Supabase Project

### 1. Environment Configuration

#### Supabase Setup
1. Create a [Supabase project](https://supabase.com).
2. Copy your Project URL and anon key from Project Settings > API.
3. Open the Supabase SQL Editor and run the SQL provided in `supabase-setup.sql` to create tables and RLS policies.
4. Create a new Storage bucket named `issue-images` and set it to Public. 

#### Demo Users Setup
Manually create two users in Supabase Authentication → Users:

**Citizen:**
- Email: citizen.civiclens@gmail.com
- Password: Citizen@123
- Auto Confirm User: ON

**Admin:**
- Email: admin.civiclens@gmail.com
- Password: Admin@123
- Auto Confirm User: ON

Then run `fix-demo-users.sql` in the Supabase SQL Editor to assign the correct roles. If roles are ever swapped, run `fix-demo-users.sql`, then logout, clear localStorage/sessionStorage, refresh, and login again.

If profile rows are missing entirely, use this SQL template in the SQL Editor:
```sql
insert into profiles (id, name, email, role, points)
values
('PASTE_CITIZEN_USER_ID_HERE', 'Demo Citizen', 'citizen.civiclens@gmail.com', 'citizen', 0),
('PASTE_ADMIN_USER_ID_HERE', 'Demo Admin', 'admin.civiclens@gmail.com', 'admin', 0)
on conflict (id) do update set
name = excluded.name,
email = excluded.email,
role = excluded.role,
points = excluded.points;
```

#### Backend Setup
1. Open `backend/.env.example` and rename it to `.env` (or create a `.env` file).
2. Add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   GEMINI_MODEL=gemini-3.5-flash
   PORT=5000
   ```

#### Frontend Setup
1. Open `frontend/.env.example` and rename it to `.env` (or create a `.env` file).
2. Add your Supabase configuration keys:
   ```env
   VITE_SUPABASE_URL=your_supabase_url_here
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   VITE_BACKEND_URL=http://localhost:5000
   ```

### 2. Running the Application

Open two terminal windows.

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```

### 3. Demo Flow
1. Open `http://localhost:5173` in your browser.
2. Click **Sign up** to create a Citizen account.
3. Login and click **Report New Issue**, upload a photo of a pothole or garbage, and click **Analyze with AI**. Watch as Gemini fills in the form!
4. Submit the report.
5. Register another account as an Admin, login, and navigate to the Admin Dashboard to track and update the status of the reported issue.

## Future Enhancements
- Mobile App using React Native.
- Push notifications for status updates.
- Automated email dispatch to respective municipal departments based on AI categorization.
- Advanced clustering on the MapView for thousands of reports.
