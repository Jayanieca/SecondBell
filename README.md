# SECOND BELL

*Don't just learn skills. Level up through them.*

---

## Project Overview
**SECOND BELL** is an immersive, AI-powered gamified technical learning and internship preparation platform designed for college students in computer science, engineering, and IT. It bridges the gap between abstract academic coursework and practical industry readiness by transforming fundamental technical education into an engaging fantasy-tech RPG universe.

## Problem Statement
Many engineering students struggle with:
1. **The Theory-Practice Gap**: Knowing syntax conceptually without knowing how to apply it to real-world debugging, system architecture, or data querying.
2. **Uncertain Skill Readiness**: Lacking a clear diagnostic tool to identify exact knowledge gaps across computing domains.
3. **Passive Study Fatigue**: Relying on unengaging video tutorials or static reading materials that lack verification and interactive rewards.

## Proposed Solution
SECOND BELL solves this by turning technical skill development into a structured role-playing adventure across six distinct worlds. Every concept is reinforced through a rigorous four-pillar learning sequence: **Learn** (study notes), **Practise** (conceptual quizzes & coding arena), **Apply** (boss battles & capstone projects), and **Progress** (verifiable XP, skill gap analysis, and a factual Skill Passport).

---

## Main Features
- **Immersive World Atlas**: Six distinct computing worlds containing 48 progressive levels.
- **Character Studio**: Customisable RPG explorer avatars with role-specific career tracks.
- **Skill Discovery & Gap Analysis**: Calibrated diagnostics and targeted prerequisite tracking.
- **Interactive Coding Arena**: Built-in Python (Pyodide WebAssembly), SQL (sql.js WebAssembly), JavaScript Web Worker, and HTML/CSS sandboxed runtimes.
- **Boss Battles**: Timed capstone challenges guarding each world.
- **NOVA AI Mentor & Roadmap Coach**: Context-aware explanations, progressive hints, and personalised study coaching backed by Google Gemini.
- **Project Arena & Reviewer Portal**: Capstone project drafting, milestone tracking, and reviewer verification.
- **Skill Passport & Achievements**: Factual learning evidence ledger without unearned or fabricated credentials.

---

## The Six Learning Worlds
1. **World 1 — Programming Forest** (9 levels): Syntax, control flow, functions, modularity, algorithmic problem-solving.
2. **World 2 — DSA Mountains** (8 levels): Arrays, pointers, sorting, searching, linked lists, trees, graphs, dynamic programming.
3. **World 3 — Core Systems Kingdom** (7 levels): Operating systems, concurrency, memory management, networks, Linux shell.
4. **World 4 — Software Builder City** (8 levels): REST APIs, database design, asynchronous workflows, git workflows, testing.
5. **World 5 — AI Dimension** (8 levels): Machine learning fundamentals, embeddings, data preprocessing, prompt engineering, fine-tuning.
6. **World 6 — Internship Citadel** (8 levels): Containerisation, CI/CD pipelines, cloud deployment, system architecture, resilience.

---

## Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Lucide React.
- **Backend**: Node.js, Express, TypeScript (`server.ts`).
- **Database & Auth**: Firebase Authentication, Cloud Firestore (with guest local storage fallback).
- **AI Integration**: Google Gemini SDK (`@google/genai`) via server-side proxy routes (`/api/mentor`, `/api/roadmap-coach`).
- **Coding Runtimes**: Pyodide (Python), sql.js (SQL), JavaScript Web Workers, CodeMirror.

---

## Application Architecture
SECOND BELL runs as a full-stack Node.js Express application. In development, Vite middleware runs inside Express for instant Hot Module Replacement. In production, Vite compiles optimized static assets into `/dist`, and Express serves both static files and API endpoints (`/api/*`), handling SPA client-side routing fallback (`*`) and dynamic OpenGraph metadata injection for crawlers.

---

## Installation & Local Development

### Prerequisites
- Node.js (v18+)
- npm

### 1. Clone & Install Dependencies
\`\`\`bash
git clone https://github.com/your-username/second-bell.git
cd second-bell
npm install
\`\`\`

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
\`\`\`bash
cp .env.example .env
\`\`\`
Populate your configuration values:
\`\`\`env
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=3000
APP_URL=https://your-app-domain.run.app
VITE_SITE_URL=https://your-app-domain.run.app
\`\`\`

### 3. Run Development Server
\`\`\`bash
npm run dev
\`\`\`
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Production Build & Startup

### 1. Build Static Assets
\`\`\`bash
npm run build
\`\`\`

### 2. Start Production Server
\`\`\`bash
npm start
\`\`\`

---

## Firebase Setup
1. Create a Firebase Project (or use your existing project ID: `gen-lang-client-0558652673`).
2. Enable **Authentication** (Google, Email/Password).
3. Provision a **Cloud Firestore** database named `ai-studio-secondbell-548a247f-5d41-4c48-8730-1567cb8825f3`.
4. Deploy Firestore security rules (`firestore.rules`).

---

## Gemini AI Setup
1. Obtain a Gemini API key from Google AI Studio.
2. Set the `GEMINI_API_KEY` environment variable on your server host.
3. The server proxies AI requests through `/api/mentor` and `/api/roadmap-coach` with built-in curriculum offline fallbacks if the key is absent.

---

## Known Limitations
- Real-time LLM features require a valid `GEMINI_API_KEY`. When unavailable, SECOND BELL automatically serves structured offline curriculum study hints and roadmap suggestions.
- Python Pyodide runtime requires WebAssembly support in the browser.

---

## Educational Disclaimer & Attribution
- **Disclaimer**: SECOND BELL is an independent educational technology platform and does not award accredited university degrees or guarantee employment outcomes.
- **Developer Attribution**: 
  - **Designed and Developed by**: M. Jayanieca
  - **Category**: AI-powered gamified educational platform
  - **Context**: Created as part of an AI website generation internship project for InAmigos Foundation (Note: InAmigos Foundation is not the owner or operator of Second Bell).
  - **AI-Assisted Development**: Developed using advanced AI coding assistance with rigorous manual verification, testing, and curriculum validation.
