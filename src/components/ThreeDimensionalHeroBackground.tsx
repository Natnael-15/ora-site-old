import React, { useRef, useEffect, useState } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ThreeDimensionalHeroBackgroundProps {
  driftSpeed?: number; // 0 to 100, default is 50
}

export default function ThreeDimensionalHeroBackground({ driftSpeed = 50 }: ThreeDimensionalHeroBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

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

    // Dynamic camera coordinates and time state
    const starCount = 45;
    const stars: Point3D[] = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * 7.0,
      y: (Math.random() - 0.5) * 4.0,
      z: (Math.random() - 0.5) * 5.0,
    }));

    // Calculate rotation speed & intensity multiplier based on the sliding feedback
    const speedMultiplier = driftSpeed / 50;

    const renderLoop = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;
      const centerX = width / 2;
      const centerY = height / 2;

      // Pure crystal-clear update pass
      ctx.clearRect(0, 0, width, height);

      // Scale significantly increased from 0.24 to 0.42 for massive immersive presence
      const scaleFactor = Math.min(width, height) * 0.42;
      const cameraDistance = 4.8;
      const time = Date.now();

      // Constantly spinning majestic automatic rotations running on multiple axes modulated dynamically
      const autoRotX = time * 0.00030 * speedMultiplier;
      const autoRotY = time * 0.00045 * speedMultiplier;
      const autoRotZ = time * 0.00015 * speedMultiplier;

      const viewRotX = autoRotX;
      const viewRotY = autoRotY;

      const cosX = Math.cos(viewRotX);
      const sinX = Math.sin(viewRotX);
      const cosY = Math.cos(viewRotY);
      const sinY = Math.sin(viewRotY);

      const project = (p3d: Point3D) => {
        // Rotate around Y-axis
        let rx1 = p3d.x * cosY - p3d.z * sinY;
        let rz1 = p3d.x * sinY + p3d.z * cosY;

        // Rotate around X-axis
        let ry2 = p3d.y * cosX - rz1 * sinX;
        let rz2 = p3d.y * sinX + rz1 * cosX;

        const depth = cameraDistance - rz2;
        const screenX = (rx1 * scaleFactor) / depth + centerX;
        const screenY = (ry2 * scaleFactor) / depth + centerY;

        return { x: screenX, y: screenY, z: rz2 };
      };

      // 1. Draw glowing background cosmic dust particles
      stars.forEach((star, idx) => {
        const starTimeOffset = time * 0.00015 * speedMultiplier;
        const curStarX = star.x + Math.sin(starTimeOffset + idx) * 0.08 * speedMultiplier;
        const curStarY = star.y + Math.cos(starTimeOffset + idx * 1.3) * 0.08 * speedMultiplier;

        const proj = project({ x: curStarX, y: curStarY, z: star.z });
        if (proj.z > cameraDistance) return;

        const size = Math.max(0.6, (2.2 * (cameraDistance - proj.z)));
        const opacity = Math.max(0.12, Math.min(0.55, 1.0 - (proj.z + 1.8) / 4.5));

        ctx.fillStyle = `rgba(245, 245, 247, ${opacity})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Add tiny aura to major stars
        if (idx % 8 === 0) {
          ctx.strokeStyle = `rgba(0, 205, 172, ${opacity * 0.3})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, size * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // 2. Build impressive high-end architectural geometries
      // Constructing a Majestic Central Basalt Monolith Structure
      const monolithH = 2.4;
      const monolithW = 0.55;
      const halfW = monolithW / 2;
      const halfH = monolithH / 2;

      // Subtly float the monolith gently up and down with depth wave drift
      const floatOffset = Math.sin(time * 0.001 * speedMultiplier) * 0.15 * speedMultiplier;

      const monolithVertices: Point3D[] = [
        { x: -halfW, y: -halfH + floatOffset, z: -halfW },
        { x: halfW, y: -halfH + floatOffset, z: -halfW },
        { x: halfW, y: -halfH + floatOffset, z: halfW },
        { x: -halfW, y: -halfH + floatOffset, z: halfW },
        { x: -halfW, y: halfH + floatOffset, z: -halfW },
        { x: halfW, y: halfH + floatOffset, z: -halfW },
        { x: halfW, y: halfH + floatOffset, z: halfW },
        { x: -halfW, y: halfH + floatOffset, z: halfW },
      ];

      const monolithEdges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // Bottom square
        [4, 5], [5, 6], [6, 7], [7, 4], // Top square
        [0, 4], [1, 5], [2, 6], [3, 7], // Pillars vertical
      ];

      const monolithProj = monolithVertices.map(project);

      // Draw Monolith structure with higher prominence and a solid crystal gradient look
      monolithEdges.forEach(([u, v]) => {
        const ptU = monolithProj[u];
        const ptV = monolithProj[v];
        const avgZ = (ptU.z + ptV.z) / 2;
        const baseOpacity = Math.max(0.18, Math.min(0.65, 1.2 - (avgZ + 1.2) / 3.0));
        // Amplify lines density softly if intensity speed is active
        const opacity = baseOpacity * (0.8 + speedMultiplier * 0.2);

        // High gloss glowing white wirelines
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ptU.x, ptU.y);
        ctx.lineTo(ptV.x, ptV.y);
        ctx.stroke();
      });

      // 3. Render Concentric Grand Gyroscopic Quantum Rings spinning independently!
      // Ring 1 (Inner Cyan Ring, offset-toggled)
      const ring1Points = 32;
      const ring1Radius = 1.1;
      ctx.beginPath();
      for (let i = 0; i <= ring1Points; i++) {
        const theta = (i / ring1Points) * Math.PI * 2;
        // Introduce independent counter-rotations
        const rx = Math.cos(theta) * ring1Radius;
        const ry = Math.sin(theta) * ring1Radius;
        const rz = Math.sin(theta + autoRotX) * 0.3 * speedMultiplier; // warping wave modulated

        const proj = project({ x: rx, y: ry, z: rz });
        
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = `rgba(0, 205, 172, 0.45)`; // Glowing brand-cyan
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Ring 2 (Middle Cosmic Purple Ring on an angled plane)
      const ring2Points = 36;
      const ring2Radius = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= ring2Points; i++) {
        const theta = (i / ring2Points) * Math.PI * 2;
        // Plane rotation
        const baseVal = Math.cos(theta) * ring2Radius;
        const orthoVal = Math.sin(theta) * ring2Radius;
        
        const rx = baseVal;
        const ry = orthoVal * Math.cos(0.8);
        const rz = orthoVal * Math.sin(0.8) + Math.cos(theta + autoRotY * 0.5) * 0.2 * speedMultiplier;

        const proj = project({ x: rx, y: ry, z: rz });
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = `rgba(138, 43, 226, 0.35)`; // Majestic brand-purple
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Ring 3 (Outer pure architectural orbital sweep with floating trackers)
      const ring3Points = 24;
      const ring3Radius = 2.15;
      for (let i = 0; i < ring3Points; i++) {
        const theta = (i / ring3Points) * Math.PI * 2 + autoRotZ * 2.0;
        const rx = Math.cos(theta) * ring3Radius;
        const ry = Math.sin(theta) * ring3Radius;
        const rz = 0;

        const proj = project({ x: rx, y: ry, z: rz });
        
        // Draw orbital telemetry trackers at nodes
        if (i % 4 === 0) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.70)";
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Outer beacon ring
          ctx.strokeStyle = "rgba(0, 205, 172, 0.3)";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 6, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [driftSpeed]);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" ref={containerRef}>
      {/* Exquisite 3D canvas backdrop layout */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-100 mix-blend-screen transition-opacity duration-1000"
      />
      {/* Dark vignette blending outer edge maps comfortably */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-[#0A0A0B]/85 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#0A0A0B] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#0A0A0B] to-transparent pointer-events-none" />
    </div>
  );
}

