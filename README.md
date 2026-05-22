<div align="center">

# 🌌 ORA — Cinematic 3D Look-Dev Studio

[![Live Demo Workspace](https://img.shields.io/badge/⚡_Live_Production-DEMO-00E5FF?style=for-the-badge&logo=vercel&logoColor=white&color=05070B)](https://ora-site-pi.vercel.app)
[![Tech Stack](https://img.shields.io/badge/Tech-React_19_%2B_Vite_6_%2B_Express-purple?style=for-the-badge&logo=react&logoColor=white&color=120F1D)](https://ora-site-pi.vercel.app)
[![Deployment Status](https://img.shields.io/badge/Vercel-Active-green?style=for-the-badge&logo=vercel&logoColor=white&color=0B2211)](https://ora-site-pi.vercel.app)

<p align="center">
  <strong>An immersive, ultra-premium 3D cinematic viewport workspace and procedural material synthesis sandbox.</strong>
</p>

*Designed for professional lighting directors, shader developers, and 3D technical artists, ORA combines real-time physical viewport parameters with a serverless synthesis engine to speed up look-development.*

---

### 🔗 [EXPLORE THE LIVE PRODUCTION DEMO HERE](https://ora-site-pi.vercel.app)

---
</div>

> [!NOTE]
> **Zero-Dependency Fallback:** If no live `AI_API_KEY` is configured, ORA's system falls back gracefully to a high-end offline shader database and preloaded rendering configurations.

---

## 🎨 Interactive Workspaces

### 1. Active Production Viewport
An immersive dark-mode 3D viewport simulating responsive cinema camera adjustments:
* 📷 **Focal Length Squeeze:** Test anamorphic lenses (e.g. *50mm Anamorphic*) and wide-angle cinema grids (*18mm*).
* 💨 **Volumetric Atmospheric Scattering:** Live density dials for god-rays, rim light beams, and dense neon fog.
* ⚙️ **Camera Optics:** Live adjustments for physical exposure, depth-of-field blur, and chromatic lens aberration.
* 🌍 **Environment Presets:** Instantly load visual presets like *Sci-Fi Corridor*, *Rainy Tokyo Alley*, and *Orbital Solitude Station*.

### 2. Material Synthesis Sandbox
Describe a texture surface in natural language (e.g., `"wet obsidian metal"`, `"liquid gold"`, `"rough mossy basalt"`), and the engine immediately calculates and outputs:
* Realistic surface roughness coefficients.
* Conductive Fresnel metallic parameters.
* Custom shader node slot names and setup recommendations.

### 3. Studio Copilot
An intelligent rendering assistant to answer advanced queries regarding composition, depth-of-field, shader coding, and lighting setups.

### 4. Bento Specs Panel
A utility dashboard showcasing quad-retopology loops, keyframe physics solvers, biomechanical skeleton weight mapping, and hardware-accelerated normal map baking.

---

## 🛠️ Architecture & Tech Stack

| Layer | Component / Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript | Core state orchestration and interactive viewport controls |
| **Aesthetics** | Vanilla CSS, HSL Variables | Ultra-premium custom dark-mode style system |
| **Motion** | Motion (Framer Motion) | High-fidelity micro-interactions and smooth physical transitions |
| **Backend API** | Express, Node.js | Translates prompts and calculates material parameters |
| **Deployment** | Vercel Serverless Functions | Serverless hosting (`api/index.ts` and `vercel.json`) |

---

## 💻 Local Setup

### 📋 Prerequisites
Make sure you have **Node.js** (v18+) installed.

### 1. Clone & Install
```bash
git clone https://github.com/Natnael-15/ora-site.git
cd ora-site
npm install
```

### 2. Configuration (`.env`)
Create a `.env` file in the root folder:
```env
# Required for live AI features (chatbot, material synthesis).
# If omitted or invalid, ORA defaults gracefully to its offline procedural engine.
AI_API_KEY="your_api_key_here"

# The local or production URL where the application is hosted.
APP_URL="http://localhost:3000"
```

### 3. Run Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### 4. Build & Run Production Bundle
To build and run the production server locally:
```bash
npm run build
npm start
```

---

## 🔗 Serverless Route Architecture
To deploy without keeping an active server listener running in a dedicated process:
* **`vercel.json`**: Rewrites all `/api/(.*)` endpoints to route directly into the serverless function root.
* **`api/index.ts`**: The serverless entry point that boots the Express instance dynamically to process requests.
