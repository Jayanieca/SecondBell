# Remaining Issues & Configuration Requirements

**Application**: SECOND BELL  
**Status**: Production Build Ready & Fully Tested Locally  

---

## 1. Environment & Configuration Requirements
1. **Gemini API Key (`GEMINI_API_KEY`)**:
   - **Status**: Unset in current container environment (`statusReason: "missing_api_key"`).
   - **Impact**: AI-powered features (NOVA advanced coach, automated roadmap AI coaching) gracefully fall back to the deterministic offline knowledge base and local response engine.
   - **User Action**: To enable live Gemini AI integration, add `GEMINI_API_KEY=your_api_key` to `.env` or the production server environment.

2. **Firebase Project & Authentication Setup (`gen-lang-client-0558652673`)**:
   - **Status**: Firebase project configured in `firebase-applet-config.json` and `firebase-blueprint.json`.
   - **Impact**: Client-side authentication and Firestore persistence operate correctly with local storage caching fallback when offline.
   - **User Action**: 
     - Enable Email/Password and Google authentication providers in the Firebase Console.
     - Add your deployment domain to Firebase Authentication **Authorized Domains**.
     - Deploy the updated `firestore.rules` using the Firebase CLI or Console.

3. **Compiled Manual Languages (`C17`, `C++17`, `Java 17`, `Bash`, `Docker`)**:
   - **Status**: Code drafting and worked solutions are fully integrated, but direct in-browser execution requires a backend compiler sandbox (Docker container worker).
   - **Impact**: Marked as `Unavailable` in-browser with guidance to compile locally using `gcc`, `g++`, or `javac`.

---

## 2. Priority User Action Checklist
1. Deploy `firestore.rules` to your Firebase project (`gen-lang-client-0558652673`).
2. Configure Authorized Domains in Firebase Authentication console.
3. (Optional) Provide a `GEMINI_API_KEY` for live AI mentor responses.
