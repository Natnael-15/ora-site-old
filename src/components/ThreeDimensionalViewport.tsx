import React, { useRef, useEffect, useState } from "react";
import { Maximize2, RotateCw, Sparkles, Sliders, Box, Grid, Play, Pause } from "lucide-react";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Face {
  indices: number[];
  color: string;
}

interface ThreeDimensionalViewportProps {
  exposure: number; // 50 to 150
  fogDensity: number; // 10 to 90
  depthOfField: number; // 0 to 60
  chromaticAberration: number; // 0 to 50
  presetType: string; // "scifi_corridor", "cyberpunk_alley", "orbital_deck"
  activeMaterialRoughness: number; // 0.0 to 1.0 (from shader node state)
  activeMaterialMetallic: number; // 0.0 to 1.0 (from active metallic state)
  colorGrading: string; // LUT filter matching active colors
  focalLength: string; // e.g., "50mm"
  isRendering?: boolean; // active compiling render sweep
}

export default function ThreeDimensionalViewport({
  exposure,
  fogDensity,
  depthOfField,
  chromaticAberration,
  presetType,
  activeMaterialRoughness,
  activeMaterialMetallic,
  colorGrading,
  focalLength,
  isRendering = false,
}: ThreeDimensionalViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Interaction State
  const [rotation, setRotation] = useState({ x: 0.35, y: -0.45 });
  const [isRotatingAutomatically, setIsRotatingAutomatically] = useState(true);
  const [renderMode, setRenderMode] = useState<"wireframe" | "shaded" | "points">("shaded");
  const [currentGeometry, setCurrentGeometry] = useState<"monolith" | "torus" | "hypergrid">("monolith");
  
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });

  // Dynamically switch model depending on the active preset
  useEffect(() => {
    if (presetType === "scifi_corridor") {
      setCurrentGeometry("hypergrid");
    } else if (presetType === "cyberpunk_alley") {
      setCurrentGeometry("torus");
    } else {
      setCurrentGeometry("monolith");
    }
  }, [presetType]);

  // Generate 3D geometries manually for absolute robust render stability
  const getGeometry = (type: "monolith" | "torus" | "hypergrid"): { vertices: Point3D[]; faces: Face[] } => {
    const vertices: Point3D[] = [];
    const faces: Face[] = [];

    if (type === "monolith") {
      // Create majestic Basalt Monolith Structure (4 pillars of differing heights)
      const pillarOffsets = [
        { dx: -0.6, dz: -0.6, h: 2.2, w: 0.35 },
        { dx: 0.6, dz: -0.6, h: 1.8, w: 0.35 },
        { dx: -0.6, dz: 0.6, h: 1.5, w: 0.35 },
        { dx: 0.6, dz: 0.6, h: 2.6, w: 0.35 },
        { dx: 0, dz: 0, h: 3.2, w: 0.45 }, // Main center monolithic tower
      ];

      pillarOffsets.forEach((p, idx) => {
        const startIdx = vertices.length;
        // Base plane coordinates
        const halfW = p.w / 2;
        const baseH = -1.2;
        const topH = baseH + p.h;

        // 8 Vertices representing cuboid pillar
        vertices.push({ x: p.dx - halfW, y: baseH, z: p.dz - halfW });
        vertices.push({ x: p.dx + halfW, y: baseH, z: p.dz - halfW });
        vertices.push({ x: p.dx + halfW, y: baseH, z: p.dz + halfW });
        vertices.push({ x: p.dx - halfW, y: baseH, z: p.dz + halfW });
        
        vertices.push({ x: p.dx - halfW, y: topH, z: p.dz - halfW });
        vertices.push({ x: p.dx + halfW, y: topH, z: p.dz - halfW });
        vertices.push({ x: p.dx + halfW, y: topH, z: p.dz + halfW });
        vertices.push({ x: p.dx - halfW, y: topH, z: p.dz + halfW });

        // Colors gradations for basalt series
        const shadeColor = idx === 4 ? "#F5F5F7" : "#55555A";

        // Sides Face indices mapping (Counter-clockwise winding)
        faces.push({ indices: [startIdx + 0, startIdx + 1, startIdx + 5, startIdx + 4], color: shadeColor });
        faces.push({ indices: [startIdx + 1, startIdx + 2, startIdx + 6, startIdx + 5], color: shadeColor });
        faces.push({ indices: [startIdx + 2, startIdx + 3, startIdx + 7, startIdx + 6], color: shadeColor });
        faces.push({ indices: [startIdx + 3, startIdx + 0, startIdx + 4, startIdx + 7], color: shadeColor });
        // Top cap face
        faces.push({ indices: [startIdx + 4, startIdx + 5, startIdx + 6, startIdx + 7], color: idx === 4 ? "#FFFFFF" : "#86868B" });
      });

    } else if (type === "torus") {
      // Create a majestic procedural Futuristic Torus Collider Knot
      const ringSegments = 40;
      const pipeSegments = 16;
      const R = 1.6; // Major radius
      const r = 0.45; // Minor radius

      for (let i = 0; i < ringSegments; i++) {
        const theta = (i / ringSegments) * Math.PI * 2;
        const cosTheta = Math.cos(theta);
        const sinTheta = Math.sin(theta);

        for (let j = 0; j < pipeSegments; j++) {
          const phi = (j / pipeSegments) * Math.PI * 2;
          const cosPhi = Math.cos(phi);
          const sinPhi = Math.sin(phi);

          // Standard parametric torus formulary
          const x = (R + r * cosPhi) * cosTheta;
          const y = r * sinPhi;
          const z = (R + r * cosPhi) * sinTheta;

          vertices.push({ x, y, z });

          // Connect segment rings with quad faces
          const nextI = (i + 1) % ringSegments;
          const nextJ = (j + 1) % pipeSegments;

          const currIdx = i * pipeSegments + j;
          const nextIIdx = nextI * pipeSegments + j;
          const nextJIdx = i * pipeSegments + nextJ;
          const nextIJIdx = nextI * pipeSegments + nextJ;

          // Alternate shade patterns map for visual cyber stripes
          const shadeType = (i + j) % 2 === 0 ? "#7A7A80" : "#222225";
          faces.push({
            indices: [currIdx, nextIIdx, nextIJIdx, nextJIdx],
            color: shadeType
          });
        }
      }

    } else {
      // Create a grid perspective structural hangar corridor
      // Back facing perspective converging corridors
      for (let zDepth = -3; zDepth <= 3; zDepth += 0.6) {
        const startIdx = vertices.length;
        // Corridor ring points (Outer box)
        vertices.push({ x: -2.0, y: -1.2, z: zDepth });
        vertices.push({ x: 2.0, y: -1.2, z: zDepth });
        vertices.push({ x: 2.0, y: 1.2, z: zDepth });
        vertices.push({ x: -2.0, y: 1.2, z: zDepth });

        // Inner structures (Internal girders)
        vertices.push({ x: -1.4, y: -0.9, z: zDepth });
        vertices.push({ x: 1.4, y: -0.9, z: zDepth });
        vertices.push({ x: 1.4, y: 0.9, z: zDepth });
        vertices.push({ x: -1.4, y: 0.9, z: zDepth });

        if (zDepth > -3) {
          const prevStart = startIdx - 8;
          // Connecting panels
          faces.push({ indices: [prevStart + 0, startIdx + 0, startIdx + 4, prevStart + 4], color: "#161618" });
          faces.push({ indices: [prevStart + 1, startIdx + 1, startIdx + 5, prevStart + 5], color: "#161618" });
          faces.push({ indices: [prevStart + 2, startIdx + 2, startIdx + 6, prevStart + 6], color: "#323236" });
          faces.push({ indices: [prevStart + 3, startIdx + 3, startIdx + 7, prevStart + 7], color: "#323236" });
        }
      }
    }

    return { vertices, faces };
  };

  // Canvas Drawing and State loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    // Handle container scaling and retina resolution
    const resizeCanvas = () => {
      const parent = containerRef.current;
      if (!parent) return;
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Dynamic rendering stats computation
    const renderLoop = () => {
      // Clear with elegant deep dark slate color matching workspace specs
      ctx.fillStyle = "#0A0A0B";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;
      const centerX = width / 2;
      const centerY = height / 2;
      // Convert focal length (e.g. "50mm" -> 50) to simulate authentic optical fields
      const parsedFocal = parseFloat(focalLength) || 50;
      // Wide angle lenses have high spatial distortion (closer camera)
      // Telephoto lenses have flat cinematic perspectives (distant camera, larger scaleFactor)
      const cameraDistance = 2.6 + (parsedFocal / 50) * 1.6;
      const scaleFactor = Math.min(width, height) * (0.12 + (parsedFocal / 50) * 0.15);

      // Rotate automated state
      let currentXRot = rotation.x;
      let currentYRot = rotation.y;

      const time = Date.now();

      if (isRotatingAutomatically) {
        currentYRot = rotation.y + time * 0.00045;
      }

      // Precalculate trig structures for rotation matrices
      const cosX = Math.cos(currentXRot);
      const sinX = Math.sin(currentXRot);
      const cosY = Math.cos(currentYRot);
      const sinY = Math.sin(currentYRot);

      const geom = getGeometry(currentGeometry);

      // 1. Transform and Project Vertices (using custom optical distance)
      const projectedPoints: { x: number; y: number; originalZ: number }[] = [];
      const transformedVertices: Point3D[] = [];

      geom.vertices.forEach((v) => {
        // Rotate around Y axis (horizontal)
        let x1 = v.x * cosY - v.z * sinY;
        let z1 = v.x * sinY + v.z * cosY;

        // Rotate around X axis (vertical)
        let y2 = v.y * cosX - z1 * sinX;
        let z2 = v.y * sinX + z1 * cosX;

        transformedVertices.push({ x: x1, y: y2, z: z2 });

        // Perspective projection calculation
        // z2 ranges from roughly -scale to +scale. Offset it so it's strictly in front of camera.
        const d = cameraDistance - z2;
        
        // Project onto 2D viewport bounds
        const px = (x1 * scaleFactor) / d + centerX;
        const py = (y2 * scaleFactor) / d + centerY;

        projectedPoints.push({ x: px, y: py, originalZ: z2 });
      });

      // 2. Sort Faces by depth (Painter's Algorithm for solid face sorting)
      interface RenderableFace {
        indices: number[];
        color: string;
        averageZ: number;
        faceIndex: number;
      }

      const renderableFaces: RenderableFace[] = [];
      geom.faces.forEach((f, idx) => {
        // Compute average Z depth across all face vertices to avoid overlapping glitches
        let sumZ = 0;
        f.indices.forEach((index) => {
          sumZ += transformedVertices[index].z;
        });
        const avgZ = sumZ / f.indices.length;

        renderableFaces.push({
          indices: f.indices,
          color: f.color,
          averageZ: avgZ,
          faceIndex: idx,
        });
      });

      // Sort back-to-front (smaller Z values are further away from camera perspective view)
      renderableFaces.sort((a, b) => a.averageZ - b.averageZ);

      // Determine colors based on dynamic exposure & post-processing filters
      const expMultiplier = exposure / 100;
      
      // Secondary chromatic deviation offset helper (0px to 8px)
      const chromOffset = chromaticAberration * 0.16;

      // 3. Render Faces
      if (renderMode === "shaded") {
        renderableFaces.forEach((rf) => {
          // Dynamic shader calculation based on normal face directional alignment
          // Simply take the surface normal components of transformedVertices
          const i0 = rf.indices[0];
          const i1 = rf.indices[1];
          const i2 = rf.indices[2];

          const v0 = transformedVertices[i0];
          const v1 = transformedVertices[i1];
          const v2 = transformedVertices[i2];

          // Edge vectors
          const ux = v1.x - v0.x;
          const uy = v1.y - v0.y;
          const uz = v1.z - v0.z;

          const vx = v2.x - v0.x;
          const vy = v2.y - v0.y;
          const vz = v2.z - v0.z;

          // Cross product to get normal
          const nx = uy * vz - uz * vy;
          const ny = uz * vx - ux * vz;
          const nz = ux * vy - uy * vx;

          // Normalize normal vector
          const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          const normal = { x: nx / len, y: ny / len, z: nz / len };

          // Simulated light source direction Vector from upper top-left
          const lightDir = { x: -0.5, y: -0.7, z: -0.5 };
          const lightLen = Math.sqrt(lightDir.x * lightDir.x + lightDir.y * lightDir.y + lightDir.z * lightDir.z);
          const normLight = { x: lightDir.x / lightLen, y: lightDir.y / lightLen, z: lightDir.z / lightLen };

          // Compute dot product of face normal and simulated light direction (diffuse lambertian reflection)
          const alignment = normal.x * normLight.x + normal.y * normLight.y + normal.z * normLight.z;
          const intensity = Math.max(0.18, Math.min(1.0, (alignment + 1) / 2)) * expMultiplier;

          // Parse base hex color into RGB channels to calculate lighting multiplier smoothly
          let baseHex = rf.color;
          if (baseHex.length === 4) {
            baseHex = `#${baseHex[1]}${baseHex[1]}${baseHex[2]}${baseHex[2]}${baseHex[3]}${baseHex[3]}`;
          }
          const rChan = parseInt(baseHex.slice(1, 3), 16) || 150;
          const gChan = parseInt(baseHex.slice(3, 5), 16) || 150;
          const bChan = parseInt(baseHex.slice(5, 7), 16) || 150;

          // Blend roughness factor: higher roughness produces flatter reflections
          const finalIntensity = intensity * (1.2 - activeMaterialRoughness * 0.52);

          let rFinal = Math.min(255, Math.floor(rChan * finalIntensity));
          let gFinal = Math.min(255, Math.floor(gChan * finalIntensity));
          let bFinal = Math.min(255, Math.floor(bChan * finalIntensity));

          // Blinn-Phong Advanced Specular highlight mapping active metallic coats
          if (activeMaterialMetallic > 0.01) {
            // The shininess is inverse to the roughness coefficient
            const shininessPower = 4.0 + (1.0 - activeMaterialRoughness) * 44.0;
            const specularFactor = Math.pow(Math.max(0, alignment), shininessPower);
            const shinyAmount = specularFactor * activeMaterialMetallic * 155;
            rFinal = Math.min(255, rFinal + Math.floor(shinyAmount));
            gFinal = Math.min(255, gFinal + Math.floor(shinyAmount));
            bFinal = Math.min(255, bFinal + Math.floor(shinyAmount));
          }

          // Dynamic Software Color Grading (LUT emulation in browser frames)
          let rTint = rFinal;
          let gTint = gFinal;
          let bTint = bFinal;
          
          const gradingLower = colorGrading.toLowerCase();
          if (gradingLower.includes("teal") || gradingLower.includes("amber")) {
            // High contrast copper and warm rust vs rich dark blues
            rTint = Math.min(255, Math.floor(rFinal * 0.92 + 18));
            gTint = Math.min(255, Math.floor(gFinal * 0.95 + 8));
            bTint = Math.min(255, Math.floor(bFinal * 1.18 + 22));
          } else if (gradingLower.includes("tokyo") || gradingLower.includes("neon") || gradingLower.includes("cyberpunk") || gradingLower.includes("drizzle")) {
            // Deep magenta shadows with glowing blue metallic highlights
            rTint = Math.min(255, Math.floor(rFinal * 1.15 + 24));
            gTint = Math.min(255, Math.floor(gFinal * 0.88));
            bTint = Math.min(255, Math.floor(bFinal * 1.30 + 38));
          } else if (gradingLower.includes("corridor") || gradingLower.includes("containment") || gradingLower.includes("titanium")) {
            // High pressure warning alert warning warm tints
            rTint = Math.min(255, Math.floor(rFinal * 1.30 + 30));
            gTint = Math.min(255, Math.floor(gFinal * 0.92 + 6));
            bTint = Math.min(255, Math.floor(bFinal * 0.80));
          } else if (gradingLower.includes("monolith") || gradingLower.includes("basalt") || gradingLower.includes("solitude")) {
            // Sleek high contrast slate gray tones
            const grayValue = Math.floor(rFinal * 0.299 + gFinal * 0.587 + bFinal * 0.114);
            rTint = Math.min(255, Math.floor(rFinal * 0.32 + grayValue * 0.68));
            gTint = Math.min(255, Math.floor(gFinal * 0.32 + grayValue * 0.68));
            bTint = Math.min(255, Math.floor(bFinal * 0.38 + grayValue * 0.68 + 12)); // cool tint
          }

          // Draw solid polygon
          ctx.beginPath();
          rf.indices.forEach((index, iIdx) => {
            const pt = projectedPoints[index];
            if (iIdx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();

          // Calculate interactive dynamic fog opacity cuing: deeper Z decays to background color
          const minZ = -2.2;
          const maxZ = 2.2;
          const depthT = Math.max(0, Math.min(1.0, (rf.averageZ - minZ) / (maxZ - minZ)));
          const dynamicFogFactor = (fogDensity / 100) * 0.95;
          const alphaFade = 1.0 - (depthT * dynamicFogFactor);

          // Render Shader colors (using tinted color grading outputs)
          ctx.fillStyle = `rgba(${rTint}, ${gTint}, ${bTint}, ${alphaFade})`;
          ctx.fill();

          // Edge lining stroke
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 * alphaFade})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        });
      }

      // Draw secondary outline wireframes or vector vertices
      if (renderMode === "wireframe" || renderMode === "points") {
        ctx.lineJoin = "round";

        // Red split chromatic aberration offset path pass
        if (chromOffset > 0.5) {
          ctx.strokeStyle = `rgba(239, 68, 68, 0.45)`;
          ctx.lineWidth = 1;
          geom.faces.forEach((f) => {
            ctx.beginPath();
            f.indices.forEach((index, iIdx) => {
              const pt = projectedPoints[index];
              if (iIdx === 0) ctx.moveTo(pt.x + chromOffset, pt.y);
              else ctx.lineTo(pt.x + chromOffset, pt.y);
            });
            ctx.closePath();
            ctx.stroke();
          });
        }

        // Standard White/Basalt Edge paths pass
        ctx.strokeStyle = "rgba(245, 245, 247, 0.65)";
        ctx.lineWidth = 1;

        geom.faces.forEach((f, fIdx) => {
          ctx.beginPath();
          f.indices.forEach((index, iIdx) => {
            const pt = projectedPoints[index];
            if (iIdx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.stroke();
        });

        // Draw individual vertex point sparkles if active
        if (renderMode === "points") {
          projectedPoints.forEach((pt) => {
            // Point sizing is offset by the dynamic Depth of Field parameter slider simulating aperture dispersion
            const dofSize = Math.max(2.0, (depthOfField / 8) + (1.2 * (cameraDistance - pt.originalZ)));
            ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, dofSize / 2, 0, Math.PI * 2);
            ctx.fill();

            // Tiny outer bokeh aura rings
            if (depthOfField > 10) {
              ctx.strokeStyle = "rgba(245, 245, 247, 0.15)";
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, dofSize * 1.5, 0, Math.PI * 2);
              ctx.stroke();
            }
          });
        }
      }

      // Draw dynamic compiling laser scanline sweeps if background render state is active
      if (isRendering) {
        const sweepY = (Math.sin(time * 0.0018) + 1.0) * 0.5 * height;
        ctx.strokeStyle = "rgba(0, 205, 172, 0.38)";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "rgba(0, 205, 172, 0.6)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, sweepY);
        ctx.lineTo(width, sweepY);
        ctx.stroke();
        
        ctx.shadowBlur = 0; // reset shadow parameter immediately

        // Compiling active telemetry text indicator
        ctx.fillStyle = "rgba(0, 205, 172, 0.80)";
        ctx.font = "9px monospace";
        ctx.fillText("NEURAL COMPILING LIGHT FIELD...", 16, 26);
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [rotation, isRotatingAutomatically, renderMode, currentGeometry, exposure, fogDensity, depthOfField, chromaticAberration, activeMaterialRoughness, activeMaterialMetallic, colorGrading, focalLength, isRendering]);

  // Pointer interaction drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    setIsRotatingAutomatically(false); // Stop auto spin when client starts custom study workshop
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    setRotation((prev) => ({
      x: prev.x + deltaY * 0.006,
      y: prev.y + deltaX * 0.006,
    }));

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="flex-1 w-full h-full relative flex flex-col justify-between bg-[#0A0A0B] overflow-hidden" ref={containerRef}>
      
      {/* Dynamic Render interactive active Canvas Workspace */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="w-full h-full cursor-grab active:cursor-grabbing block transition-all relative z-10"
      />

      {/* Floating Interactive Controller menu (Absolute top/bottom HUD overlay) */}
      <div className="absolute bottom-6 left-6 z-20 pointer-events-auto flex items-center gap-2 font-mono text-[9px] bg-black/85 backdrop-blur-md px-3.5 py-2.5 rounded-full border border-white/10 shadow-2xl">
        <span className="text-white/40 block">WORKSHOP ROTATION:</span>
        <button
          onClick={() => setIsRotatingAutomatically(!isRotatingAutomatically)}
          className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
            isRotatingAutomatically ? "bg-white/10 text-white" : "text-white/40 hover:text-white"
          }`}
        >
          {isRotatingAutomatically ? <Pause className="w-2.5 h-2.5 inline" /> : <Play className="w-2.5 h-2.5 inline" />}
          {isRotatingAutomatically ? "AUTOMATIC" : "MANUAL DRAG"}
        </button>
        <span className="text-white/20">|</span>
        <button
          onClick={() => {
            setRotation({ x: 0.35, y: -0.45 });
            setIsRotatingAutomatically(true);
          }}
          className="text-white/40 hover:text-white flex items-center gap-1"
        >
          <RotateCw className="w-2.5 h-2.5" />
          RESET
        </button>
      </div>

      {/* Floating shading style toggler */}
      <div className="absolute top-6 right-6 z-20 pointer-events-auto flex gap-1 bg-black/80 backdrop-blur px-2 py-1.5 rounded-xl border border-white/10 shadow-lg">
        <button
          onClick={() => setRenderMode("shaded")}
          className={`p-1.5 rounded font-mono text-[8px] uppercase tracking-wider transition-colors ${
            renderMode === "shaded" ? "bg-white text-black font-semibold" : "text-white/50 hover:text-white"
          }`}
          title="Shaded Basalt Surfaces"
        >
          Shaded
        </button>
        <button
          onClick={() => setRenderMode("wireframe")}
          className={`p-1.5 rounded font-mono text-[8px] uppercase tracking-wider transition-colors ${
            renderMode === "wireframe" ? "bg-white text-black font-semibold" : "text-white/50 hover:text-white"
          }`}
          title="Specular Wireframe Lines"
        >
          Wireframe
        </button>
        <button
          onClick={() => setRenderMode("points")}
          className={`p-1.5 rounded font-mono text-[8px] uppercase tracking-wider transition-colors ${
            renderMode === "points" ? "bg-white text-black font-semibold" : "text-white/50 hover:text-white"
          }`}
          title="Scattering Vertices Cloud"
        >
          Vertices
        </button>
      </div>

      {/* Mini technical stats on upper-left inside canvas */}
      <div className="absolute bottom-6 right-6 z-20 pointer-events-none text-right font-mono text-[8px] text-[#86868B]/80 leading-relaxed max-w-[150px] bg-black/40 px-3 py-2 rounded">
        <div>MODEL: {currentGeometry.toUpperCase()}</div>
        <div>AXES_ROTATION: {rotation.y.toFixed(2)}RAD</div>
        <div>SAMPLES: 4096 / INTERACTIVE</div>
      </div>
    </div>
  );
}
