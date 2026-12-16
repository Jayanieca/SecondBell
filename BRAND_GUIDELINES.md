# SECOND BELL Brand Guidelines

## 1. Brand Identity
- **Brand Name**: `SECOND BELL` (always styled in uppercase `SECOND BELL`)
- **Official Tagline**: *Don't just learn skills. Level up through them.*
- **Short Description**: *An interactive learning universe where students discover technical skills, complete practical quests and prepare for their future careers.*
- **Mission Statement**: *To make technical skill development more structured, engaging, personalised and accessible to students.*
- **Designer & Developer**: M. Jayanieca (created independently during an AI website generation internship task for InAmigos Foundation; InAmigos Foundation does not own, operate, or endorse SECOND BELL).

---

## 2. Logo System & Usage Rules
Located in `public/brand/` and implemented via `<BrandLogo />` (`src/components/artwork/BellLogo.tsx`):

| File | Purpose |
| --- | --- |
| `public/brand/second-bell-logo.svg` | Primary horizontal lockup (emblem + wordmark + sub-tagline) |
| `public/brand/second-bell-emblem.svg` | Standalone square crest emblem (`viewBox="0 0 64 64"`) |
| `public/brand/second-bell-logo-dark.svg` | Dark-background horizontal variant (`#0B1020`–`#252B52`) |
| `public/brand/second-bell-logo-light.svg` | Light-background horizontal variant (`#FFFFFF`–`#F5F3EC`) |
| `public/brand/second-bell-monochrome.svg` | Single-colour dark monochrome print/minimal variant |

### Symbolism
- **Bell Silhouette**: Resonant academic bell marking the transition from passive theory to active practice.
- **Ascending Pathway**: Three rising teal steps inside the bell represent progressive mastery (*Learn → Practise → Apply*).
- **Circuit Traces**: Subtle lateral node traces bridge traditional scholarship with modern computing craft.
- **Tower Arch & Spire**: Grounds the emblem within the Academy citadel architecture of the landing universe.

### Clear Space & Minimum Size
- Maintain a clear space margin equal to at least **25% of the emblem width** around all sides of the lockup.
- **Minimum Emblem Size**: `16px × 16px` (use simplified compact silhouette for favicons `16px`/`32px`).
- **Minimum Horizontal Logo Width**: `140px`.
- Do not stretch, skew, apply harsh drop-shadows behind thin strokes, swap gold/teal roles arbitrarily, or overlay cluttered textures beneath the wordmark.

---

## 3. Colour Palette & Tokens
Defined in `src/index.css` under `@theme` and `:root`:

- **Primary Midnight Navy**: `#0B1020` (`--sb-midnight-navy`)
- **Deep Indigo**: `#252B52` (`--sb-deep-indigo`)
- **Primary Accent Gold (Antique Gold)**: `#E9B95F` (`--sb-antique-gold`)
- **Secondary Accent Teal (Luminous Teal)**: `#48D6C5` (`--sb-luminous-teal`)
- **Light Surface / Text (Soft Ivory)**: `#F5F3EC` (`--sb-soft-ivory`)
- **Muted Text**: `#A7B0C4` (`--sb-muted-text`)

### World Themes
Each of the six worlds retains its dedicated environmental accent system:
1. **Programming Forest** (`#64F4C3` / `#0D3B2E`)
2. **Data Waterfall** (`#22D3EE` / `#0D2C4D`)
3. **Architecture & Systems** (`#E9B95F` / `#3B2E10`)
4. **Cyber Defence Spire** (`#FB7185` / `#3B1526`)
5. **AI & Neural Foundry** (`#8B5CF6` / `#28194E`)
6. **Internship Citadel** (`#FBBF24` / `#332510`)

---

## 4. Typography System
- **Brand Display (`--font-brand`)**: `Cinzel` (`600`, `700`) — reserved selectively for the `SECOND BELL` brand wordmark, cinematic headings, major world banners, and milestone highlights.
- **UI Display (`--font-display`)**: `Outfit` (`500`, `600`, `700`) — section headings, cards, navigation headers.
- **Body & Interface (`--font-sans`)**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — readable coursework, forms, settings, assessments, and navigation.
- **Code & Technical Telemetry (`--font-mono`)**: `JetBrains Mono` (`400`–`700`) — Coding Arena editors, terminal traces, XP/level badges, and section eyebrows.

---

## 5. Voice, Tone & Integrity
- **Encouraging & Clear**: Speak directly to students preparing for technical careers—confident, structured, and approachable without hype.
- **Factual Honesty**: Never fabricate user counts, awards, ratings, employer partnerships, certifications, or accredited degrees. Skill Passports report actual recorded quiz, coding practice, boss battle, and project evidence.

---

## 6. Browser Icons & Social Preview Assets
- **SVG Favicon**: `/favicon.svg`
- **Multi-Size ICO**: `/favicon.ico` (`16×16`, `32×32`, `48×48`)
- **PNG Icons**: `/icons/favicon-16x16.png`, `/icons/favicon-32x32.png`, `/icons/apple-touch-icon.png` (`180×180`), `/icons/icon-192x192.png`, `/icons/icon-512x512.png`, `/icons/maskable-icon-512x512.png`
- **Manifest**: `/site.webmanifest`
- **Social Sharing Card (1200×630)**: `/brand/second-bell-social-preview.png`
