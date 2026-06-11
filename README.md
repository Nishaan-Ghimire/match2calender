# Match2Calendar — FIFA World Cup 2026

Match2Calendar is a premium, offline-first client-side web utility built for fans of the FIFA World Cup 2026. Browse any of the 104 matches, customize filters by stage, country, or host venue, select the fixtures you want to track, and export them directly to your calendar application (Google Calendar, Apple Calendar, Outlook) via standardized `.ics` calendar packages—with **zero login**, **zero cookies**, and **zero tracking**.

## 🎯 Key Capabilities & Features

-   **All 104 Fixtures**: Full database mapping of confirmed Group Stage and provisional Knockout slots (Round of 32 through to the World Cup Final).
-   **Dynamic Local Timezones**: Kickoff times are automatically parsed from UTC and translated back to the user's localized timezone inside the browser interface.
-   **Elastic Filters**: Instantly query matches in real-time by country name, stadium label, or host city while using advanced stage pills (e.g. Group stage, Quarter-Final) or Group badges (Groups A through L).
-   **Rich Selection States**: Full visual indication when toggle-clicking cards, supporting quick selections like "Select All Results" or "Select All Group Stage".
-   **Zero Backend, Zero Friction**: ICS calendar generation occurs entirely client-side using safe standard APIs and the standard `ics` calendar package.
-   **Shareable Configurations**: Selected match IDs are continuously synchronized to the URL hash, allowing users to bookmark or share their customized calendar presets.
-   **Bonus Live Countdowns**: Future matches automatically display a live updating countdown tracker.

---

## 🛠 Tech Stack

-   **Framework**: React 19 + TypeScript + Vite
-   **Styling**: Tailwind CSS v4 with bespoke layout configurations
-   **Calendar Generation**: RFC-5545 `.ics` creator with high-performance JS backup generator
-   **Animations**: Custom GPU-accelerated CSS keyframe transitions (staggered cards, bottom bar elastic floats, slide-in toasts)
-   **Interactions**: `canvas-confetti` celebrations on successful export
-   **UI Icons**: `lucide-react`

---

## 🚀 Installation & Local Development Instructions

If you export or download this repository, you can launch the local development server easily:

### 1. Install Dependencies
Run the package installation using npm or yarn:
```bash
npm install
```

### 2. Launch Development Server
```bash
npm run dev
```

### 3. Build & Production Preview
```bash
# Compile and build production-ready files
npm run build

# Preview build locally
npm run preview
```

Open [http://localhost:3000](http://localhost:3000) inside your web browser to play with the application.
