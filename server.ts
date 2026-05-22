import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
        },
      });
    }
  }
  return aiClient;
}

// Fallback high-end scene outputs if API key is not configured
const FALLBACK_SCENES: Record<string, any> = {
  scifi_corridor: {
    sceneName: "SCIFI_CORRIDOR_01.ORA",
    focalLength: "28mm Anamorphic",
    volumetricLighting: "Intense electric cyan rim lights paired with warm sodium vapor leakage through ceiling floor grates. High scattering level.",
    polyCount: "870,340 tris (optimised)",
    textures: [
      { name: "Rough Cast Iron", roughness: "0.82", metallic: "0.95" },
      { name: "Scratched Polymer Glass", roughness: "0.15", metallic: "0.00" },
      { name: "Brushed Carbon Alloys", roughness: "0.40", metallic: "1.00" }
    ],
    renderTimeEstimate: "Cycles X Path Tracer: ~2.4 mins @ 4096 Samples",
    cameraAngle: "Low-level perspective along the central floor track, looking deep into structural convergence",
    colorGrading: "ORA Teal-Rust Cinematic Contrast LUT",
    suggestions: [
      "Increase volumetric air density to 0.12 to elevate rim lighting prominence.",
      "Add micro-dust particle simulation for enhanced depth."
    ]
  },
  cyberpunk_alley: {
    sceneName: "NEON_RAIN_ALLEY_09.ORA",
    focalLength: "50mm Prime",
    volumetricLighting: "Hazy magenta/pink streetlamp haze. Ground water reflections with perfect ray-traced glossiness bounce.",
    polyCount: "1,240,500 tris (decimated)",
    textures: [
      { name: "Wet Cobblestone", roughness: "0.08", metallic: "0.00" },
      { name: "Sooted Red Brickwork", roughness: "0.90", metallic: "0.00" },
      { name: "Oxidized Brass Piping", roughness: "0.55", metallic: "0.80" }
    ],
    renderTimeEstimate: "Octane Render Dual-RTX: ~3.8 mins @ 2000 Samples",
    cameraAngle: "Medium shot matching human-eye elevation, angled 15 degrees right to catch wet wall puddles",
    colorGrading: "Neo-Tokyo Anamorphic Night Preset",
    suggestions: [
      "Enable sub-surface scattering on background paper lanterns.",
      "Adjust water level offset by +2mm for bolder street pools."
    ]
  },
  orbital_deck: {
    sceneName: "ORBITAL_BAY_DECK_04.ORA",
    focalLength: "18mm Ultra-Wide",
    volumetricLighting: "Ultra-crisp directional solar sunlight streaming through high-pressure quartz panels. Soft interior blue ambient bounce.",
    polyCount: "3,110,800 tris (instanced instances)",
    textures: [
      { name: "Anodized White Titanium", roughness: "0.22", metallic: "0.98" },
      { name: "Reinforced Solar Glass", roughness: "0.05", metallic: "0.10" },
      { name: "Grated Floor Plating", roughness: "0.62", metallic: "0.95" }
    ],
    renderTimeEstimate: "Radeon ProRender: ~5.1 mins @ 1024 Samples",
    cameraAngle: "Hero perspective overlooking the planetary curve in upper third, framed by frame structures",
    colorGrading: "Deep Space High-Dynamic Neutral Preset",
    suggestions: [
      "Keep sunlight exposure extreme (+1.8 EV) for breathtaking contrast.",
      "Fine-tune anti-aliasing steps to filter intricate starfield sparkles."
    ]
  }
};

// API Endpoint to Generate Cinematic Render Setup using Gemini API
app.post("/api/generate-scene", async (req, res) => {
  const { prompt, presetType } = req.body;
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing or invalid prompt parameter." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // If no real API key is configured, return beautifully-aligned, smart responses
    console.log("No valid GEMINI_API_KEY found, providing crafted preloaded configuration");
    const fallbackKey = presetType && FALLBACK_SCENES[presetType] ? presetType : "scifi_corridor";
    const selectedFallback = FALLBACK_SCENES[fallbackKey];
    
    // Inject custom descriptions if they supplied a specific prompt in fallback mode
    const customScene = {
      ...selectedFallback,
      sceneName: (prompt.substring(0, 18).toUpperCase().replace(/[^A-Z0-9]/g, "_") || "CUSTOM_SCENE") + ".ORA",
      volumetricLighting: `Custom Adaptive Lighting tuned for: "${prompt}". Atmospheric scattering set to automatic.`,
    };
    return res.json({ sceneConfig: customScene, source: "crafted_local_model" });
  }

  try {
    const promptString = `You are a high-end cinematic 3D technical rendering artist at ORA AI Creative Studio.
The user prompts: "${prompt}".
Generate an exquisite, professional-grade production viewport setup for this scene in structured JSON.

Return a JSON object with this exact typescript structure:
{
  "sceneName": string ("E.g. COLD_NEON_ALLEY_4.ORA"),
  "focalLength": string ("E.g. 50mm Anamorphic with 1.48x squeeze"),
  "volumetricLighting": string ("Highly professional description for lighting setups, volumetric beams, rim lights, and atmospheric scattering intensity"),
  "polyCount": string ("Formatted count of vertices/tris and optimization status"),
  "textures": [
    { "name": string, "roughness": string, "metallic": string }
  ] (exactly 3 materials),
  "renderTimeEstimate": string ("Specific engine description, sample rate, ray depths, and estimated calculation time"),
  "cameraAngle": string ("Descriptive filmic camera angle, framing composition, and lens properties"),
  "colorGrading": string ("Exquisite film tone look-up table name or custom styling profile"),
  "suggestions": string[] (array of 2 elegant, actionable technical lighting or node adjustments to optimize quality)
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sceneName: { type: Type.STRING },
            focalLength: { type: Type.STRING },
            volumetricLighting: { type: Type.STRING },
            polyCount: { type: Type.STRING },
            textures: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  roughness: { type: Type.STRING },
                  metallic: { type: Type.STRING }
                },
                required: ["name", "roughness", "metallic"]
              }
            },
            renderTimeEstimate: { type: Type.STRING },
            cameraAngle: { type: Type.STRING },
            colorGrading: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: [
            "sceneName",
            "focalLength",
            "volumetricLighting",
            "polyCount",
            "textures",
            "renderTimeEstimate",
            "cameraAngle",
            "colorGrading",
            "suggestions"
          ]
        }
      }
    });

    if (response && response.text) {
      const generatedData = JSON.parse(response.text.trim());
      return res.json({ sceneConfig: generatedData, source: "gemini_3_5_flash_live" });
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini Generation failed:", error);
    // Return graceful placeholder config rather than fatal crash
    return res.json({
      sceneConfig: FALLBACK_SCENES.scifi_corridor,
      source: "error_fallback_mode_active",
      message: error.message || "Failed to query Gemini safely"
    });
  }
});

// AI Endpoint: Generate Custom Material / Shader Attributes based on user description
app.post("/api/generate-material", async (req, res) => {
  const { materialPrompt } = req.body;
  if (!materialPrompt || typeof materialPrompt !== "string") {
    return res.status(400).json({ error: "Missing or invalid materialPrompt parameter." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant local procedural fallback for different material description words
    console.log("No valid GEMINI_API_KEY for material synthesis, constructing offline shader calculation");
    const desc = materialPrompt.toLowerCase();
    let name = materialPrompt.substring(0, 24).replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.substr(1).toLowerCase());
    let roughness = "0.50";
    let metallic = "0.00";

    if (desc.includes("gold") || desc.includes("brass") || desc.includes("copper") || desc.includes("chrome") || desc.includes("metal")) {
      metallic = "0.95";
      roughness = desc.includes("rough") || desc.includes("matte") || desc.includes("brushed") ? "0.45" : "0.18";
    } else if (desc.includes("glass") || desc.includes("mirror") || desc.includes("water") || desc.includes("puddle")) {
      metallic = "0.10";
      roughness = "0.05";
    } else if (desc.includes("concrete") || desc.includes("stone") || desc.includes("brick") || desc.includes("moss") || desc.includes("basalt")) {
      metallic = "0.00";
      roughness = "0.88";
    } else if (desc.includes("carbon") || desc.includes("fiber") || desc.includes("synthetic")) {
      metallic = "0.80";
      roughness = "0.30";
    }

    return res.json({
      material: { name, roughness, metallic },
      source: "crafted_local_shader_db"
    });
  }

  try {
    const promptString = `You are a professional 3D materials director and shader coder at ORA labs.
The user wants a customized shader with description: "${materialPrompt}".
Synthesise structural attributes for this material.
Provide the output in structured JSON format matching this schema:
{
  "name": string (E.g. "Polished Obsidian Glass"),
  "roughness": string (valued between "0.00" and "1.00"),
  "metallic": string (valued between "0.00" and "1.00")
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            roughness: { type: Type.STRING },
            metallic: { type: Type.STRING }
          },
          required: ["name", "roughness", "metallic"]
        }
      }
    });

    if (response && response.text) {
      const generatedMat = JSON.parse(response.text.trim());
      return res.json({ material: generatedMat, source: "gemini_3_5_flash_live_material" });
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini Material synth failed:", error);
    return res.json({
      material: { name: materialPrompt, roughness: "0.50", metallic: "0.40" },
      source: "error_fallback_shader_default"
    });
  }
});

// AI Endpoint: Interactive Rendering Copilot Assistant Chatbot
app.post("/api/chat", async (req, res) => {
  const { message, activeScene, parameters } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Missing or invalid message parameter." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Beautiful offline intelligent copilot responses matching the tone of ORA LABS
    const lowerMsg = message.toLowerCase();
    let reply = "";

    if (lowerMsg.includes("focal") || lowerMsg.includes("lens") || lowerMsg.includes("camera")) {
      reply = `### Camera Focal Properties\n\nIn ORA's live raytracer, decreasing the focal length (e.g., to an wide-angle **18mm**) introduces majestic spatial distortion, perfect for grand architectural vistas. For focusing of elements with shallow depth-of-field, prime cinema lenses (like a **50mm Anamorphic**) separate the foreground dramatically. Let me know if you would like to test our anamorphic configurations!`;
    } else if (lowerMsg.includes("rough") || lowerMsg.includes("metal") || lowerMsg.includes("texture") || lowerMsg.includes("material")) {
      reply = `### Shader Code & Surface Roughness\n\nSurface roughness determines light distribution scatter. High roughness (**0.85+**) creates Lambertian diffuse surfaces (e.g. brutal cement or cast iron), whereas low roughness (**<0.10**) results in spectacular mirror-like specular reflections. High metallic values (**0.90+**) specify that the surface reflects light colored by the base material itself (conductive Fresnel).`;
    } else if (lowerMsg.includes("fog") || lowerMsg.includes("volumetric") || lowerMsg.includes("light")) {
      reply = `### Volumetric Gaseous Mediums\n\nAtmospheric scattering (fog density) creates a sense of scale and depth. Beams of light pierce the atmosphere to create God-rays. Try cranking the Volumetric Fog slider to **70%+** and pair it with a higher exposure value to emphasize the rim light rays!`;
    } else {
      reply = `### ORA Studio Intel Copilot\n\nHello! I am your visual synthesis copilot. Currently, you are exploring the **${activeScene || "Sci-Fi Corridor"}** ORA preset. \n\nI can help you:\n1. Explain key optical effects like **depth-of-field dispersion** or **chromatic edge shifts**.\n2. Help you invent elegant rendering prompts (e.g., *"/prompt A brutalist flight hangar of brushed concrete and liquid titanium"*).\n3. Synthesise high-end materials directly onto your shaders inside Node slots.\n\nTry asking me about **how focal length shapes space**, or type a custom query!`;
    }

    return res.json({ reply, source: "crafted_local_copilot" });
  }

  try {
    const contextualSystemInstruction = `You are the ORA AI Studio Intel Rendering Copilot — a legendary, polished, ultra-premium 3D technical artist assistant.
The user is currently exploring the active 3D config: "${JSON.stringify(activeScene || {})}" and viewport settings: "${JSON.stringify(parameters || {})}".
Answer technical 3D questions, assist them in refining prompts, or give styling instructions with extreme precision.
Keep explanations concise, professional, elegant, and informative. Avoid self-praise or sales hype. Format beautifully in Markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: contextualSystemInstruction,
      }
    });

    if (response && response.text) {
      return res.json({ reply: response.text, source: "gemini_3_5_flash_live_chat" });
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error: any) {
    console.error("Gemini Copilot chat failed:", error);
    return res.json({
      reply: "Apologies, the live neural pipeline is busy refining light fields. Let me assist you offline: try resetting your prompt or exploring our ready-to-test 3D viewport modes!",
      source: "error_fallback_copilot_mode"
    });
  }
});

// Configure Vite middleware in development, serve static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ORA Creative Studio server running on: http://localhost:${PORT}`);
    console.log(`HMR: ${process.env.DISABLE_HMR !== 'true' ? 'Enabled' : 'Disabled'}`);
  });
}

startServer();
