export interface Material {
  name: string;
  roughness: string;
  metallic: string;
}

export interface SceneConfig {
  sceneName: string;
  focalLength: string;
  volumetricLighting: string;
  polyCount: string;
  textures: Material[];
  renderTimeEstimate: string;
  cameraAngle: string;
  colorGrading: string;
  suggestions: string[];
}

export interface BentoFeature {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  technicalMetric: string;
  detailedExplanation: string;
  interactiveModeType: "topology" | "keyframe" | "skeleton" | "decimator";
}

export interface PricingTier {
  name: string;
  description: string;
  basePrice: number;
  gpuQuota: string;
  storageQuota: string;
  renderPriority: string;
  teamSeats: number;
}
