# ORA — Cinematic Creative Studio

An interactive, ultra-premium 3D cinematic viewport configuration workspace and material synthesis sandbox. Built for professional lighting artists, modelers, and technical directors, ORA combines real-time physical simulation panels with a procedural synthesis pipeline to speed up look-development.

## Live Demo
Experience the production environment live: [decoy-pi.vercel.app](https://decoy-pi.vercel.app)

---

## Key Features

- **Active Production Canvas**: A rich, dark-mode 3D viewport canvas showcasing responsive adjustments for focal length anamorphic squeeze, volumetric fog dispersion, physical exposure, depth-of-field, and chromatic lens aberration.
- **Preconfigured Environment Presets**: Out-of-the-box setups representing complex cinematic spaces:
  - *Sci-Fi Corridor*: High-contrast cyan rim-lighting paired with sodium floor leakage.
  - *Rainy Tokyo Alley*: Glowing neon billboards reflecting into wet cobblestone puddle mirrors.
  - *Orbital Solitude Station*: Ultra-wide solar bay overlooking a planetary curve.
- **Material Synthesis Sandbox**: Input a descriptive material name (e.g. *wet obsidian metal*, *corroded gold*, *rough mossy basalt*) to generate accurate metallic, roughness, and shader attribute outputs in real-time.
- **Interactive Technical Copilot**: A built-in rendering assistant to answer physical lighting questions, provide composition tips, and suggest shader setups.
- **Bento Workspace Utilities**: Demonstrates secondary animation physics, retopology quad loops, skeleton pivot rigging, and Normal-map texture compression parameters.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (Framer Motion)
- **Backend & Middleware**: Express (API serverless middleware), Node.js, `tsx` (development runner)
- **Compilation**: Vite v6 (static assets), `esbuild` (production server bundle)
- **Hosting & Infrastructure**: Vercel Serverless Functions (`api/index.ts`), Vercel edge deployment

---

## Getting Started

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Installation
Clone the repository and install all dependencies:
```bash
git clone https://github.com/Natnael-15/ora-site.git
cd ora-site
npm install
```

### 2. Configure Environment Variables
Rename `.env.example` to `.env.local` or create a `.env` file in the root directory:
```env
# Optional: Add your Gemini API Key to enable live generation models
# If omitted or invalid, ORA defaults gracefully to its procedural offline engines.
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start Development Server
Run the local dev task (Vite + Express API server):
```bash
npm run dev
```
Open your browser and navigate to: `http://localhost:3000`

### 4. Build for Production
To test the production build locally:
```bash
npm run build
npm start
```
This builds the static frontend to `dist/`, bundles `server.ts` to `dist/server.cjs` via `esbuild`, and runs the Node server serving the static files.

---

## Vercel Serverless Integration

To allow Express API endpoints to run seamlessly in a serverless environment on Vercel without requiring a dedicated server process, the codebase uses a split routing structure:
- **`vercel.json`**: Rewrites all `/api/*` traffic directly to the serverless function handler.
- **`api/index.ts`**: The serverless entry point that initializes the Express app, mounts the schema validation routes, and handles requests without spawning an active listener.
- **Static Assets**: Vite automatically builds assets to `dist/`, which Vercel serving at the edge.
