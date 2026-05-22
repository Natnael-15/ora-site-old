<div align="center">

# 🌌 ORA — Cinematic Creative Studio

[![Website](https://img.shields.io/badge/Live-Demo-brightgreen?style=for-the-badge&logo=vercel&logoColor=white&color=000)](https://ora-site-pi.vercel.app)
[![Tech Stack](https://img.shields.io/badge/Tech-React_19_%2B_Vite_%2B_Express-blue?style=for-the-badge&logo=react&logoColor=white&color=0A0A0B)](https://ora-site-pi.vercel.app)
[![Build Status](https://img.shields.io/badge/Vercel-Deployed-success?style=for-the-badge&logo=vercel&logoColor=white&color=000000)](https://ora-site-pi.vercel.app)

<p align="center">
  <strong>An interactive, ultra-premium 3D cinematic viewport configuration workspace and material synthesis sandbox.</strong>
</p>

*Built for professional lighting artists, 3D modelers, and technical directors, ORA merges real-time physical look-dev panels with a serverless synthesis engine.*

</div>

---

## 🚀 Experience The Production Canvas
The deployment is live on Vercel:
> 🔗 **[ora-site-pi.vercel.app](https://ora-site-pi.vercel.app)**

*Note: If a `GEMINI_API_KEY` is not present, ORA falls back gracefully to a built-in offline shader database and preloaded rendering presets.*

---

## 🎨 Interactive Workspaces

### 1. Active Production Viewport
An immersive dark-mode 3D viewport showcasing responsive visual effects configuration:
* **Focal Length Squeeze**: Prime lenses (e.g., *50mm Anamorphic*) and wide-angle cinema grids (*18mm*).
* **Volumetric Scattering**: Density adjustments for god-rays, rim light beams, and dense neon fog.
* **Camera Optics**: Live parameters for physical exposure, depth-of-field blur, and chromatic lens aberration.
* **Environment Presets**: Quick-load files like *Sci-Fi Corridor*, *Rainy Tokyo Alley*, and *Orbital Solitude Station*.

### 2. Material Synthesis Sandbox
Describe a material texture surface layout in natural language (e.g., `"wet obsidian metal"`, `"liquid gold"`, `"rough mossy basalt"`), and the engine immediately calculates and outputs:
* Realistic surface roughness coefficients
* Conductive Fresnel metallic parameters
* Custom shader node slot names

### 3. Studio Copilot
A technical rendering copilot chat panel to answer advanced queries regarding composition, depth-of-field, shader coding, and lighting setups.

### 4. Bento Specs Panel
Showcases retopology quad loops, keyframe physics solvers, biomechanical skeleton weight mapping, and hardware-accelerated normal map baking.

---

## 🛠️ Architecture & Tech Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, TypeScript | Implements state management and layout controls |
| **Animations** | Motion, Lucide Icons | Handles smooth transition physics and micro-interactions |
| **Styling** | Tailwind CSS v4, Vanilla CSS | Curates sleek dark-theme aesthetics |
| **API Endpoints** | Express, Node.js | Translates prompts and processes copilot queries |
| **Compilation** | Vite 6, esbuild | Bundles production assets and runs the development server |
| **Serverless Route** | Vercel Serverless Function | Wraps Express routing inside `api/index.ts` |

---

## 💻 Local Setup

### 📋 Prerequisites
Make sure you have **Node.js** (v18+) installed.

### 1. Clone & Install
```bash
git clone https://github.com/Natnael-15/Ora-site.git
cd Ora-site
npm install
```

### 2. Configuration (`.env`)
Create a `.env` file in the root folder:
```env
# Optional: Live generative models key (ORA will fall back to local shaders if omitted)
GEMINI_API_KEY=your_api_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### 4. Build & Run Production Bundle
```bash
npm run build
npm start
```

---

## 🔗 Vercel Serverless Integration

To run Express routes in a serverless function structure without maintaining a dedicated listener process, the project maps endpoints via:
* **`vercel.json`**:
  ```json
  {
    "version": 2,
    "rewrites": [
      { "source": "/api/(.*)", "destination": "/api" }
    ]
  }
  ```
* **`api/index.ts`**: The serverless entry point that boots the Express instance, processes requests dynamically, and responds to Vercel's API gateways.
