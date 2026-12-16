# SECOND BELL — Deployment Guide

This guide details the recommended production deployment procedure for **SECOND BELL** on Google Cloud Run via Google AI Studio.

---

## 1. Recommended Deployment Method
Google AI Studio's integrated **Cloud Run deployment workflow** is the recommended pathway for deploying SECOND BELL as a full-stack Node.js + React container.

---

## 2. Required Environment Variables
Configure the following environment variables in your Cloud Run service settings:

| Variable Name | Description | Required | Example |
| --- | --- | --- | --- |
| `PORT` | Server listening port | Yes (Default: `3000`) | `3000` |
| `GEMINI_API_KEY` | Google Gemini API key for NOVA AI Mentor | Recommended | `AIzaSy...` |
| `VITE_SITE_URL` | Public production URL for canonicals & OG tags | Yes | `https://your-service.run.app` |
| `APP_URL` | Application root URL fallback | Recommended | `https://your-service.run.app` |

---

## 3. Firebase Configuration Requirements
- **Project ID**: `gen-lang-client-0558652673`
- **Firestore Database ID**: `ai-studio-secondbell-548a247f-5d41-4c48-8730-1567cb8825f3`
- **Authentication**: Enable Google sign-in and Email/Password authentication in the Firebase Console.
- **Authorized Domains**: Add your Cloud Run domain (`your-service.run.app`) to your Firebase Authentication authorized domains list.

---

## 4. Production Startup Commands
In `package.json`, production startup is configured as:
\`\`\`json
"scripts": {
  "build": "vite build",
  "start": "node server.ts"
}
\`\`\`
Cloud Run automatically invokes <code class="text-[#48D6C5]">npm run build</code> followed by <code class="text-[#48D6C5]">npm start</code> using tsx / Node.

---

## 5. Post-Deployment Verification Steps
1. **Health Check**: Verify `GET /api/health` returns status `ok` and `authMode`.
2. **Landing Experience**: Confirm the hero title, navigation, and environmental animations load correctly.
3. **Guest & Auth Flow**: Test entering as a guest or signing in via Firebase Auth.
4. **World Atlas & Quests**: Verify world navigation and level loading across all six worlds.
5. **Coding Runtimes**: Run a Python exercise in the Coding Arena to verify Pyodide loading.
6. **NOVA AI**: Test sending a prompt to NOVA to verify AI mentor responses.

---

## 6. Billing Considerations
- Cloud Run offers scale-to-zero capabilities with generous free tier allowances.
- Firebase Firestore operates within free tier quota limits for typical student cohorts.
- Gemini API usage depends on your Google AI Studio account tier and token consumption.
