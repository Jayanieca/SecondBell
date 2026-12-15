# SECOND BELL · Google AI Studio build prompts

Use the eight prompts in order in one project. Start with the extracted SecondBell-Preview.html as the visual and interaction reference and SecondBell-Track-B.json as the curriculum. If the builder does not accept HTML input, supply the desktop and mobile screenshots and the extracted template.html and app.js as reference text. The placeholder __CONTENT__ in template.html stands for the curriculum JSON. Keep a working copy after each part. The lab ZIPs contain companion materials, not application dependencies.

The preview is a standalone study edition. It stores one practice profile in the browser, embeds answers for self-review and demonstrates output prediction in P1. A live AI tutor, evidence uploads, authentication, server grading and publication remain implementation work. Do not describe these as live in a demo.

## 1 · Foundation and data

Build SECOND BELL, a responsive role-playing learning platform for college students preparing for technical internships. Track B only. Use React and TypeScript, with a separate backend for private keys and graded results. Use the attached curriculum as the source of truth. Parse worlds as name and levelIds, levels as a flat array keyed by id, and routes as a dictionary keyed by role. Preserve notes, Unicode, inline code, prerequisites, sources, examples, practice tasks, worked solutions and answer explanations exactly. Render educational code as escaped text. Never evaluate learner submissions in the browser or the web server process.

Validate 6 worlds, 48 unique level IDs, 240 questions, 144 exercises, 48 bosses, 6 career paths and 7,300 available XP. I8 replaces 150 XP with 250. Check each route for missing or out-of-order prerequisites. Show a useful error if content is missing. Keep practice and verified data separate. Stop after the navigation shell, data loader and tests work.

## 2 · Homepage and design system

Reproduce the attached original SECOND BELL visual direction. Use midnight #0b0e1b, panels #151a2e, mint #85f5cf and text #f6f6ff. Use a bold sans-serif headline with monospace eyebrow labels, rounded panels and restrained shadows. Reuse the bell icon and original SVG landscapes from the reference. Keep the hero text as real HTML. Headline: “Don’t just learn skills. Level up through them.” Place Create character and Explore map beside a moonlit forest, castle and the current explorer. Add Home, Worlds, Dashboard, Roadmap, Passport and Player navigation, a six-world atlas and a concise About section explaining the learning process.

At 360px use a stacked hero with illustration below the copy. At desktop widths use a two-column composition. Keep focus states, contrast, keyboard navigation and reduced-motion support. Check every navigation destination and never show invented enrolment counts or reviews.

## 3 · Character and player profile

Build a live avatar editor using the supplied original SVG character. Support Explorer, Coder and Cyber Knight, three hairstyles, four hair colours, four skin tones, four outfits and three accessory choices. Accept a trimmed 1–24 character player name. Escape user text. Do not request real names, contact information or a date of birth. Appearance never changes academic difficulty. Let players choose and later change any of the six roles without losing shared skill evidence. Start at level 1 with zero XP. Save guest preferences and resume state in versioned local storage, with an in-memory fallback. Display a clear local-only message. Verify reload and editing.

## 4 · Worlds, dashboard and progress

Create illustrated, clickable worlds with distinct environments: Programming Forest, DSA Mountains, Core Systems Kingdom, Software Builder City, AI Dimension and Internship Citadel. Each world opens a level list. Add a path view showing the active role’s ordered levels and dependency links. Distinguish available, preview, pending review and verified states using text and icons. Show which prerequisite is missing and link directly to it. P1 is open immediately. Keep all notes available to browse. Unlock progression only after all requirements are satisfied. I8 additionally needs every preceding ID on the selected route. Optional worlds are never forced.

Show a dashboard with the player's character, resume action, next eligible lesson, quiz history, verified XP and project goal. Keep verified completions separate from quiz passes. Test changing from web development to AI/ML with shared progress.

## 5 · Quest engine and rewards

Implement Learn, Understand, Practice, Apply and Boss stages with the provided content. Include 5 questions with zero-based answerIndex, explanations after submission, 3 exercises, progressive hints, test cases and a boss rubric. Offer an optional 15-minute practice timer and an untimed option. Keep the P1 Clockkeeper prediction challenge as a clearly labelled practice demo. Production progress requires at least 4/5 quiz answers, 2/3 verified tasks and every boss criterion. A fresh practical checkpoint can replace introductory work only under the curriculum rules.

Separate learner-facing prompts from private grading keys. Unverified work remains pending. If no isolated grading service is available, offer rubric review without claiming automatic execution. Store one reward per player and level on the backend using a unique constraint. Replaying a completed level must not duplicate XP. Show the Array Master badge on verified D1. Test failed, pending, passed and repeated submissions. Add world-specific lab downloads from the six supplied ZIPs.

## 6 · Assessment, gap analysis and roadmap

Generate a diagnostic plan from the selected route. Use mapped questions to sample relevant foundations and one practical checkpoint for each skill group being evaluated. Do not treat a skipped question as a failure. Show unassessed, needs practice, conceptual evidence and practical evidence separately. Explain results using the task or question IDs, not a single unsupported mastery percentage. Use prerequisites to recommend the first eligible gap. For each recommendation show the missing skill, the reason it matters, the next quest and a lesson reference. Recalculate after a verified assessment or role change. Keep the fixed route available even when AI is offline.

## 7 · Mentor, projects and passport

Connect Gemini only through a backend with server-side secrets. Provide only the current lesson, vetted source links and minimum relevant progress. Offer explain, example, hint and next-step actions. Label generated explanations and extra practice. The model cannot grade core questions, change XP, invent sources or alter locks. In the absence of configured AI show fixed lesson hints and label them as saved hints. Handle timeout or quota errors without blocking lessons.

For Project Arena use routes[role].project, checks and evidence. Let a learner save an evidence description, optional repository link, individual contribution and limitations. Validate links and do not auto-publish or auto-approve submissions. Include pending, revision requested and verified states. The Skill Passport separates assessed topics, reviewed challenges, project evidence and badges. Mark it as a learning record. Reviewers must be authorised separately from students.

## 8 · Integration, accessibility and submission

Test all 48 lessons and six role routes, first-time guest creation, profile editing, keyboard-only navigation, reload recovery, unavailable storage, wrong answers, retakes, missing prerequisites, checkpoints, review states, XP replay, broken evidence links and mentor failure. Confirm no placeholder controls or exposed credentials. Check pages at 360, 390, 768 and 1360 pixels. Provide a concise issue list with observed outcomes. Keep the site in preview until I choose a publishing destination.

For the internship capture the homepage, character studio, atlas, sample lesson, quiz feedback, roadmap and passport. Keep screenshots, exported original source, this prompt history and any live URL together. Describe only features demonstrated in the final build. Keep the LinkedIn draft separate and tag InAmigos Foundation when posting. Save the published post screenshot for Drive.

