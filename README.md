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
- **Demo Mode:** Fully functional even without Firebase backend through an intelligent LocalStorage fallback and pre-seeded demo data.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS v4, React Router, React Leaflet, Axios, Firebase SDK.
- **Backend**: Node.js, Express, Multer, @google/genai, CORS, Dotenv.
- **Database/Auth**: Firebase Authentication & Firestore (with localStorage fallback).

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- NPM
- A Google Gemini API Key

### 1. Environment Configuration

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
2. (Optional) Add your Firebase configuration keys if you want real database/auth. If left blank, the app will automatically use its internal Demo Mode.
   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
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
2. Click **Continue as Demo Citizen** on the login page.
3. You will see a dashboard with pre-seeded demo data (if Firebase is not configured).
4. Click **Report New Issue**, upload a photo of a pothole or garbage, and click **Analyze with AI**. Watch as Gemini fills in the form!
5. Submit the report.
6. Logout, and click **Continue as Demo Admin** to view the report on the Admin Dashboard and change its status to "In Progress".

## Future Enhancements
- Mobile App using React Native.
- Push notifications via Firebase Cloud Messaging for status updates.
- Automated email dispatch to respective municipal departments based on AI categorization.
- Advanced clustering on the MapView for thousands of reports.
