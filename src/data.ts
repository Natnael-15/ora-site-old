import { BentoFeature, SceneConfig } from "./types";

export const PRESET_SCENES = [
  {
    id: "scifi_corridor",
    name: "Sci-Fi Corridor",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCe0DP4M9vxlAn96jT21EakC7cIpelVf15w4IlE03FoSq4srB8psfAjooGKYnCMn6c57_zT6jNJBBANFKYLbB_tZiJkVviuIVJ_fSUDlMuc8mRhUctUBiEZaZl2UIBpsyK7pJ-cpYzz-TWdntqTNd5gq36OhE_EXBz021nyU-FuOEWTah18v31lvnKwDw-zNtJyPOHBC4fFAjRbBeQtkZSYXc2g7hlomp53v2RrsqSxmZ3ZbvC39lkpf53NKSPQGgt0_U3H2C-FKa3y",
    description: "Cold metallic framing with glowing cyan and warm sodium lighting leakage.",
    config: {
      sceneName: "SCIFI_CORRIDOR_01.ORA",
      focalLength: "28mm Anamorphic with 1.33x squeeze",
      volumetricLighting: "Heavy neon-cyan fog with sodium floor leakage (Level 8.2)",
      polyCount: "870,340 Polygon Vertices",
      textures: [
        { name: "Rough Cast Iron", roughness: "0.82", metallic: "0.95" },
        { name: "Scratched Polymer Glass", roughness: "0.15", metallic: "0.00" },
        { name: "Brushed Carbon Alloys", roughness: "0.40", metallic: "1.00" }
      ],
      renderTimeEstimate: "Cycles X Path Tracer: ~2.4 mins @ 4096 Samples",
      cameraAngle: "Low-level perspective along central rail track",
      colorGrading: "ORA Teal-Rust Cinematic LUT",
      suggestions: [
        "Increase air density to 1.15 to isolate high-altitude rim lighting beams.",
        "Toggle chromatic aberration (0.35px) to simulate realistic anamorphic lens artifacts."
      ]
    } as SceneConfig
  },
  {
    id: "cyberpunk_alley",
    name: "Rainy Tokyo Alley",
    image: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&q=80&w=1200",
    description: "Sleek glowing billboards reflecting into deep cobblestone puddle mirrors.",
    config: {
      sceneName: "NEON_RAIN_ALLEY_09.ORA",
      focalLength: "50mm Prime f/1.2",
      volumetricLighting: "Hazy pink sodium ambient with volumetric laser grid projectors",
      polyCount: "1,240,500 Polygon Vertices",
      textures: [
        { name: "Wet Cobblestone (Glossy)", roughness: "0.08", metallic: "0.00" },
        { name: "Sooted Red Brickwork", roughness: "0.90", metallic: "0.00" },
        { name: "Oxidized Brass Piping", roughness: "0.55", metallic: "0.80" }
      ],
      renderTimeEstimate: "Octane Dual-RTX Render: ~3.8 mins @ 2012 Samples",
      cameraAngle: "Eye-level medium portrait framing with soft bokeh separation",
      colorGrading: "Neo-Tokyo Anamorphic Night Profile",
      suggestions: [
        "Enable sub-surface scattering on background neon paper lanterns.",
        "Change reflection depth offsets (+3mm) to capture secondary wet reflections."
      ]
    } as SceneConfig
  },
  {
    id: "orbital_deck",
    name: "Orbital Solitude Station",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200",
    description: "Ultra-wide pristine solar bay overlooking a breathtaking celestial arc.",
    config: {
      sceneName: "ORBITAL_BAY_DECK_04.ORA",
      focalLength: "18mm Cosmic Wide-Angle",
      volumetricLighting: "Blinded high-exposure solar sunlight streaming through high-pressure quartz panels",
      polyCount: "3,110,800 Polygon Vertices",
      textures: [
        { name: "Anodized White Titanium", roughness: "0.22", metallic: "0.98" },
        { name: "Reinforced Solar Glass", roughness: "0.05", metallic: "0.10" },
        { name: "Grated Floor Plating", roughness: "0.62", metallic: "0.95" }
      ],
      renderTimeEstimate: "Radeon ProRender GPU Parallel: ~5.1 mins @ 1024 Samples",
      cameraAngle: "Extreme wide-angle looking out over planetary atmosphere",
      colorGrading: "Deep Space High-Contrast Neutral profile",
      suggestions: [
        "Keep sunlight intensity offset high at +1.8 EV to showcase brutalist shadows.",
        "Calibrate anti-aliasing steps to filter intricate starfield sparkles."
      ]
    } as SceneConfig
  }
];

export const BENTO_FEATURES: BentoFeature[] = [
  {
    id: "modelling",
    title: "AI Modelling Assistant",
    subtitle: "TOPOLOGY & STRUCTURE",
    badge: "PRO-LEVEL ENGINE",
    description: "Translate visual layouts, prompts, or simple sketches into mathematically correct, production-ready quad topology in seconds. No raw dense meshes, just pristine workflow structure.",
    technicalMetric: "82% Polygon Decimation Efficiency",
    detailedExplanation: "By running an asynchronous auto-retopologising flow on our neural mesh engine, ORA converts messy high-poly counts into continuous loop-optimised quad networks. It analyses density gradients, preserves critical edges, and creates clean uvs structure ready for immediate subdivision rendering.",
    interactiveModeType: "topology"
  },
  {
    id: "timeline",
    title: "Timeline Helper",
    subtitle: "MOTION CONTROL",
    badge: "120 FPS SMOOTHING",
    description: "Instant generative keyframing and physical motion interpolation. Define key emotional milestones and let our spatial trajectory networks solve secondary animation physics.",
    technicalMetric: "0.02ms Real-time Physics Solve",
    detailedExplanation: "Our timeline synthesiser uses deep reinforcement physics models to evaluate inertia, gravity, and material weights. Change any motion curves in real-time to compute drag coefficients, dynamic muscle deformations, or advanced wind flutter setups with a premium interactive feedback curve.",
    interactiveModeType: "keyframe"
  },
  {
    id: "rigging",
    title: "Auto-Rigging Synthesiser",
    subtitle: "CHARACTER PREP",
    badge: "BIOMECHANICAL MATCH",
    description: "One-click skeletal skeleton mapping tailored to asymmetrical organic volumes. Instantly auto-weight paints vertex groups and builds complex nested control rigs.",
    technicalMetric: "No-Paint Weighting Formula",
    detailedExplanation: "ORA maps the inner density centroid coordinates of any imported character mesh to automatically locate natural pivots. It builds skinning weights using a proprietary fast-solver that prevents bone-twists and clipping, outputting ready-to-test skeletons compliant with FBX or Unreal skeletal standards.",
    interactiveModeType: "skeleton"
  },
  {
    id: "optimisation",
    title: "Scene Decimation & Optimisation",
    subtitle: "STABLE PERFORMANCE",
    badge: "REAL-TIME COMPRESSION",
    description: "Real-time edge decimation and high-tier texture compression without visible fidelity loss. Perfect for exporting heavy offline cinematic environments to real-time engine targets.",
    technicalMetric: "0% Visible Loss at 12:1 Compression",
    detailedExplanation: "The decimator employs high-resolution normal maps baking at the hardware level during triangle collapse. It runs texture-coordinate preserving iterations to downscale 8K textures with minimal pixel artifacts while preserving exact UV maps alignments and lighting shadows contours.",
    interactiveModeType: "decimator"
  }
];

export const PRICE_TIERS = [
  {
    name: "Creator",
    description: "For individual artists seeking high-tier standalone production.",
    basePrice: 49,
    gpuQuota: "20 hours Dedicated RTX 4090",
    storageQuota: "250 GB Encrypted SSD Space",
    renderPriority: "Standard Queue Tier",
    teamSeats: 1
  },
  {
    name: "Visionary",
    description: "Our core subscription for elite creatives demanding massive power.",
    basePrice: 129,
    gpuQuota: "80 hours Dedicated H100 Parallel computing",
    storageQuota: "1.5 TB Ultra-fast NVMe Cloud Storage",
    renderPriority: "Accelerated Priority Tier (Instant)",
    teamSeats: 3
  },
  {
    name: "Studio Collective",
    description: "For full-scale visual agencies requiring infinite render workflows.",
    basePrice: 499,
    gpuQuota: "Unlimited High-Capacity Clusters",
    storageQuota: "12 TB Dedicated Shared Enterprise Drive",
    renderPriority: "Dedicated Instant-Pass Queue (Guaranteed Zero Wait)",
    teamSeats: 12
  }
];
