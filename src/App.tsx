import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Layers, 
  Video, 
  Sliders, 
  Settings, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2, 
  ChevronRight, 
  Terminal, 
  Check, 
  ExternalLink, 
  Cpu, 
  Activity, 
  Send, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Compass, 
  Layers3, 
  Workflow, 
  Zap, 
  User, 
  HelpCircle,
  FileCode
} from "lucide-react";
import { PRESET_SCENES, BENTO_FEATURES, PRICE_TIERS } from "./data";
import { SceneConfig, BentoFeature, Material } from "./types";
import ThreeDimensionalViewport from "./components/ThreeDimensionalViewport";
import ThreeDimensionalHeroBackground from "./components/ThreeDimensionalHeroBackground";

export default function App() {
  // Navigation active anchors
  const [activeSection, setActiveSection] = useState("workspace");

  // Viewport display mode: "cinematic" (classic render) or "interactive" (fully dragging custom 3D projection)
  const [viewportMode, setViewportMode] = useState<"cinematic" | "interactive">("interactive");

  // Live Creative Workspace Sandbox State
  const [selectedPresetId, setSelectedPresetId] = useState("scifi_corridor");
  const [promptInput, setPromptInput] = useState("Create a cinematic sci-fi corridor with volumetric lighting...");
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderMilestone, setRenderMilestone] = useState("");
  const [activeConfig, setActiveConfig] = useState<SceneConfig>(PRESET_SCENES[0].config);
  
  // Dynamic Workspace Post-Processing sliders
  const [fogDensity, setFogDensity] = useState(45); // %
  const [exposure, setExposure] = useState(100); // %
  const [depthOfField, setDepthOfField] = useState(20); // %
  const [chromaticAberration, setChromaticAberration] = useState(15); // %
  const [floatingDrift, setFloatingDrift] = useState(50); // %
  const [activeMaterialIndex, setActiveMaterialIndex] = useState(0);

  // Dynamic Bento feature playground
  const [selectedFeatureId, setSelectedFeatureId] = useState("modelling");
  
  // Interactive Custom Tier builder variables
  const [customTierPrice, setCustomTierPrice] = useState(129);
  const [gpuHours, setGpuHours] = useState(80);
  const [cloudStorage, setCloudStorage] = useState(1.5); // TB
  const [nodeSpeed, setNodeSpeed] = useState(3); // nodes

  // Waitlist State
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [isSignedUp, setIsSignedUp] = useState(false);
  const [signUpSuccessMsg, setSignUpSuccessMsg] = useState("");

  // Ambient soundscape control state
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(30);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorNodeRef = useRef<OscillatorNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // UI Interactive AI Toolbelt states
  const [aiActiveTab, setAiActiveTab] = useState<"chat" | "synth" | "styles">("chat");
  
  // AI Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ sender: "user" | "ora"; text: string }>>([
    { sender: "ora", text: "Welcome back, creator. Ask me to refine render setups, explain optical properties, or synthesise beautiful textures directly onto active shader slots." }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Material Synth states
  const [materialPrompt, setMaterialPrompt] = useState("");
  const [isSynthLoading, setIsSynthLoading] = useState(false);
  const [synthFeedback, setSynthFeedback] = useState("");

  const handleMaterialChange = (index: number, field: "name" | "roughness" | "metallic", value: string) => {
    setActiveConfig(prev => {
      const updatedTextures = [...prev.textures];
      if (updatedTextures[index]) {
        updatedTextures[index] = {
          ...updatedTextures[index],
          [field]: value
        };
      }
      return {
        ...prev,
        textures: updatedTextures
      };
    });
  };

  const handleSynthesizeMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialPrompt.trim() || isSynthLoading) return;

    setIsSynthLoading(true);
    setSynthFeedback("Consulting neural shader nodes...");

    try {
      const response = await fetch("/api/generate-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialPrompt })
      });
      const data = await response.json();
      if (data && data.material) {
        handleMaterialChange(activeMaterialIndex, "name", data.material.name);
        handleMaterialChange(activeMaterialIndex, "roughness", data.material.roughness);
        handleMaterialChange(activeMaterialIndex, "metallic", data.material.metallic);
        setSynthFeedback(`Shader compiled: '${data.material.name}' injected into Node ${activeMaterialIndex + 1}!`);
        setMaterialPrompt("");
      }
    } catch (err) {
      console.error("Material synthesis error:", err);
      setSynthFeedback("Pipeline compression anomaly. Direct manual overrides active.");
    } finally {
      setIsSynthLoading(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: "user", text: userMsg }]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMsg,
          activeScene: activeConfig,
          parameters: { fogDensity, exposure, depthOfField, chromaticAberration }
        })
      });
      const data = await response.json();
      if (data && data.reply) {
        setChatHistory(prev => [...prev, { sender: "ora", text: data.reply }]);
      }
    } catch (err) {
      console.error("Chat copilot query failed:", err);
      setChatHistory(prev => [...prev, { sender: "ora", text: "The neural network is busy computing air densities. Manual overrides remain online for safety." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Instantly transform via quick dramatic styles
  const applyPresetStyle = (stylePrompt: string, id: string) => {
    setPromptInput(stylePrompt);
    setSelectedPresetId(id);
    const selected = PRESET_SCENES.find(p => p.id === id);
    if (selected) {
      const updatedConfig = { ...selected.config };
      setActiveConfig(updatedConfig);
    }
  };

  // Initialize selected preset configuration
  const handlePresetSelect = (id: string) => {
    setSelectedPresetId(id);
    const selected = PRESET_SCENES.find(p => p.id === id);
    if (selected) {
      setPromptInput(`Create a cinematic ${selected.name.toLowerCase()} with high-contrast renders...`);
      setActiveConfig(selected.config);
    }
  };

  // Trigger real backend Gemini scene generation
  const handleGerativeRender = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || isRendering) return;

    setIsRendering(true);
    setRenderProgress(0);
    setRenderMilestone("Negotiating orbital compute shards...");

    // Simulated progress countdown with beautiful technical milestones
    const milestones = [
      { prg: 15, msg: "Allocating Ray Trace path queues..." },
      { prg: 40, msg: "Re-evaluating normal-maps and roughness tensors..." },
      { prg: 70, msg: "Generating volumetric high-scattering atmospheric clouds..." },
      { prg: 90, msg: "Finalizing post-processing LUT grade..." }
    ];

    const timer = setInterval(() => {
      setRenderProgress(prev => {
        const next = prev + Math.floor(Math.random() * 8) + 4;
        const currentMs = milestones.find(m => next >= m.prg && prev < m.prg);
        if (currentMs) {
          setRenderMilestone(currentMs.msg);
        }
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, 150);

    try {
      const response = await fetch("/api/generate-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptInput, presetType: selectedPresetId })
      });
      const data = await response.json();
      
      // Artificial delay to allow user to experience the luxurious render progress screen
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      if (data && data.sceneConfig) {
        setActiveConfig(data.sceneConfig);
      }
    } catch (err) {
      console.error("Failed to generate scene via ORA Engine:", err);
    } finally {
      setIsRendering(false);
      setRenderProgress(100);
    }
  };

  // Cinematic Ambient Audio Generator (Web Audio API)
  const toggleAmbientSound = () => {
    if (isAmbientPlaying) {
      // Pause oscillator smoothly
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.linearRampToValueAtTime(0, audioContextRef.current?.currentTime || 0 + 0.5);
      }
      setTimeout(() => {
        oscillatorNodeRef.current?.stop();
        audioContextRef.current?.close();
        oscillatorNodeRef.current = null;
        audioContextRef.current = null;
      }, 600);
      setIsAmbientPlaying(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;

        // Create low-frequency drone oscillator simulating cooling hardware/ambient chamber hum
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        // Deep C harmonic tuning frequency (55Hz / 110Hz combination)
        osc.frequency.setValueAtTime(55, ctx.currentTime);
        oscillatorNodeRef.current = osc;

        // Apply steep lowpass filter to make it a heavy, warm cinema sound
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.setValueAtTime(90, ctx.currentTime);
        lowpass.Q.setValueAtTime(4, ctx.currentTime);
        filterNodeRef.current = lowpass;

        // Volume node
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime((ambientVolume / 100) * 0.15, ctx.currentTime + 1.5);
        gainNodeRef.current = gain;

        // Chains
        osc.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        setIsAmbientPlaying(true);
      } catch (err) {
        console.error("Web Audio API not supported in this frame:", err);
      }
    }
  };

  // Adjust volume of hum in real time
  const handleVolumeChange = (volValue: number) => {
    setAmbientVolume(volValue);
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.linearRampToValueAtTime((volValue / 100) * 0.15, audioContextRef.current.currentTime + 0.1);
    }
  };

  // Update calculation results for customizable pricing subscription
  useEffect(() => {
    // Formula for creative rendering cost projection
    const computed = Math.round(
      (gpuHours * 0.95) + 
      (cloudStorage * 15.0) + 
      (nodeSpeed * 18.5)
    );
    setCustomTierPrice(computed);
  }, [gpuHours, cloudStorage, nodeSpeed]);

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    
    setIsSignedUp(true);
    setSignUpSuccessMsg(`Welcome visionary. We have secured your exclusive queue allocation under reservation token: ORA-${Math.floor(Math.random() * 8999) + 1000}`);
    
    // Save locally
    const saved = localStorage.getItem("ora-waitlist") || "[]";
    const emails = JSON.parse(saved);
    emails.push(waitlistEmail);
    localStorage.setItem("ora-waitlist", JSON.stringify(emails));
  };

  const currentSceneObj = PRESET_SCENES.find(p => p.id === selectedPresetId) || PRESET_SCENES[0];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F5F5F7] flex flex-col relative overflow-hidden font-sans select-none">
      {/* Background static overlays */}
      <div className="atmospheric-mesh" />

      {/* Modern Blurry Sticky Topbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0B]/40 backdrop-blur-md border-b border-white/[0.06] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <a href="#" className="font-display font-semibold text-xl tracking-tighter uppercase text-[#F5F5F7] flex items-center gap-3">
              <span className="w-1 h-5 bg-[#F5F5F7] rounded-full inline-block"></span>
              ORA
              <span className="font-mono text-[9px] tracking-widest text-[#86868B] uppercase font-normal">v4.5</span>
            </a>

            {/* Anchors desktop links */}
            <nav className="hidden md:flex items-center gap-10 text-[11px] uppercase tracking-[0.2em] text-[#86868B] font-medium">
              <a 
                href="#workspace" 
                onClick={() => setActiveSection("workspace")}
                className={`transition-opacity hover:opacity-100 ${activeSection === "workspace" ? "text-[#F5F5F7]" : "opacity-60"}`}
              >
                Workspace
              </a>
              <a 
                href="#features" 
                onClick={() => setActiveSection("features")}
                className={`transition-opacity hover:opacity-100 ${activeSection === "features" ? "text-[#F5F5F7]" : "opacity-60"}`}
              >
                Engine Specs
              </a>
              <a 
                href="#tailoring" 
                onClick={() => setActiveSection("tailoring")}
                className={`transition-opacity hover:opacity-100 ${activeSection === "tailoring" ? "text-[#F5F5F7]" : "opacity-60"}`}
              >
                Pricing Setup
              </a>
              <a 
                href="#ambience" 
                onClick={() => setActiveSection("ambience")}
                className={`transition-opacity hover:opacity-100 ${activeSection === "ambience" ? "text-[#F5F5F7]" : "opacity-30"}`}
              >
                Soundscape
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.02] border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span className="font-mono text-[9px] text-[#86868B] tracking-widest uppercase">H100 ONLINE</span>
            </div>
            
            <a href="#tailoring" className="px-6 py-2.5 bg-white text-black text-[11px] font-bold uppercase tracking-widest rounded-full hover:bg-black hover:text-white border border-white transition-all duration-300">
              Join Waitlist
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-12 pt-36 pb-32 relative z-10">
        
        {/* Apple-level Cinematic Hero intro */}
        <section className="text-center max-w-5xl mx-auto mb-28 relative py-24 md:py-32 px-6 md:px-12 rounded-3xl border border-white/[0.04] bg-[#0A0A0B]/30 backdrop-blur-[1px] overflow-hidden shadow-2xl">
          {/* Live, interactive 3D elements floating behind */}
          <ThreeDimensionalHeroBackground driftSpeed={floatingDrift} />

          <div className="relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.02] border border-white/5 mb-8"
            >
              <Sparkles className="w-3 h-3 text-[#F5F5F7]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#86868B]">Edition 001 — Autumnal Echoes</span>
            </motion.div>

            {/* Giant Display Header */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="font-display font-medium text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[0.95em] text-[#F5F5F7]"
            >
              Architecture <br className="hidden sm:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-300 to-white/60">of Silence.</span>
            </motion.h1>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.0, delay: 0.3 }}
              className="mt-8 flex gap-4 justify-center"
            >
              <div className="w-12 h-[1px] bg-white/30 self-center"></div>
              <p className="max-w-md text-sm text-[#86868B] leading-relaxed text-center font-light">
                A curated study of minimal forms and the spaces in between. Designed for visual artists who appreciate the weight of functional quietness.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-12 flex flex-wrap justify-center gap-4"
            >
              <a href="#workspace" className="px-6 py-3 bg-white text-black text-[11px] font-bold uppercase tracking-widest rounded-full hover:bg-black hover:text-white border border-white transition-all duration-300">
                Open Studio Setup
              </a>
              <a href="#features" className="px-6 py-3 bg-white/[0.02] text-white/80 hover:bg-white/[0.05] border border-white/10 text-[11px] font-bold uppercase tracking-widest rounded-full transition-all duration-300">
                Specs Manifesto
              </a>
            </motion.div>
          </div>
        </section>

        {/* SECTION 1: STUDIO WORKSPACE SANDBOX */}
        <section id="workspace" className="mb-40 scroll-mt-24">
          <div className="flex flex-col lg:flex-row items-start justify-between mb-10 gap-6 border-b border-white/[0.04] pb-6">
            <div>
              <span className="font-mono text-[11px] text-brand-cyan tracking-widest uppercase">01 / LIVE SIMULATION PANELS</span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white mt-2">Active Production Canvas</h2>
              <p className="text-sm text-[#cfc4c5]/60 mt-1">Select an environment preset or type below to generate cinematic 3D setup specifications instantly with the ORA Synthesis Engine.</p>
            </div>

            {/* Interactive Environment Preset Selectors */}
            <div className="flex flex-wrap gap-2">
              {PRESET_SCENES.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`px-4 py-2 rounded-full text-xs font-mono transition-all duration-300 border ${
                    selectedPresetId === preset.id 
                      ? "bg-white text-black border-white" 
                      : "bg-white/[0.02] text-white/60 border-white/10 hover:text-white hover:bg-white/[0.05]"
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Workspace Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
            
            {/* 3D Viewport Panel Area (Left - 8 columns) */}
            <div className="xl:col-span-8 flex flex-col gap-4">
              {/* Main Cinematic Image Display Window with dynamic CSS filters applied */}
              <div className="glow-card rounded-2xl overflow-hidden aspect-video relative flex flex-col bg-black group border border-white/10 shadow-2xl">
                
                {/* Header coordinates line */}
                <div className="h-11 border-b border-white/[0.05] flex items-center justify-between px-5 bg-[#0A0A0B] font-mono text-[10px] text-white/50">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-pulse" />
                    <span className="tracking-widest uppercase">
                      PORT_STREAM : {viewportMode === "interactive" ? "INTERACTIVE_3D_WORKSHOP" : "LIVE_CINEMATIC_FEED"}
                    </span>
                  </div>
                  
                  {/* Mode Tabs Selectors */}
                  <div className="flex items-center gap-3">
                    <div className="flex bg-white/[0.02] p-0.5 rounded-full border border-white/10">
                      <button
                        type="button"
                        onClick={() => setViewportMode("interactive")}
                        className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-wider uppercase transition-all duration-200 ${
                          viewportMode === "interactive" 
                            ? "bg-white text-black bg-opacity-100" 
                            : "text-white/40 hover:text-white"
                        }`}
                      >
                        Interactive 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewportMode("cinematic")}
                        className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-wider uppercase transition-all duration-200 ${
                          viewportMode === "cinematic" 
                            ? "bg-white text-black bg-opacity-100" 
                            : "text-white/40 hover:text-white"
                        }`}
                      >
                        Cinematic Feed
                      </button>
                    </div>
                    <span className="hidden sm:inline text-white/20">|</span>
                    <span className="hidden sm:inline">FOCAL: {activeConfig.focalLength}</span>
                  </div>
                </div>

                {/* Main Render Image Block */}
                <div className="relative flex-1 bg-[#0A0A0B] overflow-hidden flex items-center justify-center">
                  
                  {viewportMode === "interactive" ? (
                    <ThreeDimensionalViewport 
                      exposure={exposure}
                      fogDensity={fogDensity}
                      depthOfField={depthOfField}
                      chromaticAberration={chromaticAberration}
                      presetType={selectedPresetId}
                      activeMaterialRoughness={
                        activeConfig.textures[activeMaterialIndex] 
                          ? parseFloat(activeConfig.textures[activeMaterialIndex].roughness) 
                          : 0.5
                      }
                      activeMaterialMetallic={
                        activeConfig.textures[activeMaterialIndex] 
                          ? parseFloat(activeConfig.textures[activeMaterialIndex].metallic) 
                          : 0.5
                      }
                      colorGrading={activeConfig.colorGrading}
                      focalLength={activeConfig.focalLength}
                      isRendering={isRendering}
                    />
                  ) : (
                    <>
                      {/* Dynamic Render Image with custom real-time sliders filters active */}
                      <motion.img 
                        src={currentSceneObj.image} 
                        alt={activeConfig.sceneName}
                        key={selectedPresetId}
                        initial={{ scale: 1.05, opacity: 0.1 }}
                        animate={{ scale: 1.0, opacity: 1.0 }}
                        transition={{ duration: 1.2 }}
                        className="w-full h-full object-cover select-none pointer-events-none transition-all duration-300"
                        style={{
                          // Dynamic filter maps based on exposure and custom creative adjustments
                          filter: `
                            brightness(${exposure / 100}) 
                            contrast(${1.0 + (exposure - 100) / 400}) 
                            blur(${depthOfField * 0.05}px)
                          `,
                        }}
                      />

                      {/* Dynamic Chromatic Aberration RGB simulator overlay */}
                      <div 
                        className="absolute inset-0 pointer-events-none balance-blend mix-blend-screen opacity-40 transition-all duration-300"
                        style={{
                          boxShadow: `inset 0 0 ${chromaticAberration * 2}px rgba(0, 113, 236, 0.45)`,
                          background: `radial-gradient(circle, transparent 40%, rgba(138,43,226,${chromaticAberration / 400}) 100%)`
                        }}
                      />

                      {/* Volumetric atmosphere fog density simulator */}
                      <div 
                        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-sky-950/20 via-transparent to-transparent opacity-80 transition-all duration-300"
                        style={{
                          backdropFilter: `blur(${fogDensity / 7}px)`,
                          backgroundColor: `rgba(0, 113, 236, ${fogDensity / 600})`,
                        }}
                      />
                    </>
                  )}

                  {/* ORA Engine Render Loading Overlay Screens */}
                  <AnimatePresence>
                    {isRendering && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#060608]/90 backdrop-blur-md flex flex-col items-center justify-center p-8 z-30"
                      >
                        <div className="max-w-md w-full text-center space-y-6">
                          <div className="relative w-20 h-20 mx-auto">
                            {/* Spinning tech wheels */}
                            <div className="absolute inset-0 border-t-2 border-r-2 border-brand-cyan rounded-full animate-spin duration-1000" />
                            <div className="absolute inset-2 border-b-2 border-l-2 border-brand-purple rounded-full animate-spin duration-700 reverse-spin" />
                            <Cpu className="w-6 h-6 absolute inset-0 m-auto text-brand-cyan animate-pulse" />
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-white text-lg font-mono font-medium tracking-wide">ORA ENGINE SYNTHESIZING...</h3>
                            <p className="font-mono text-xs text-brand-cyan/80 tracking-widest">{renderMilestone}</p>
                          </div>

                          {/* Beautiful dynamic progress percentage visual */}
                          <div className="space-y-1">
                            <div className="flex justify-between font-mono text-[10px] text-white/40">
                              <span>BAKE PROGRESS</span>
                              <span>{renderProgress}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/10">
                              <motion.div 
                                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                                initial={{ width: "0%" }}
                                animate={{ width: `${renderProgress}%` }}
                                transition={{ duration: 0.2 }}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5 font-mono text-[9px] text-[#cfc4c5]/60">
                            <div className="text-left">
                              <span className="block text-white/30">ENGINE</span>
                              <span>DEFERRED_GPU_PRO</span>
                            </div>
                            <div className="text-right">
                              <span className="block text-white/30">SAMPLING TYPE</span>
                              <span>MONTE_CARLO_RT</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Adaptive floating indicators/hotspots inside the viewport */}
                  <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none z-10 font-mono text-[10px] tracking-wider text-white">
                    <div className="px-2.5 py-1 rounded bg-[#0A0A0B]/80 backdrop-blur-md border border-white/10 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-ping" />
                      VOLUMETRIC: {fogDensity}%
                    </div>
                    <div className="px-2.5 py-1 rounded bg-[#0A0A0B]/80 backdrop-blur-md border border-white/10 flex items-center gap-2">
                      EXPOSURE: {(exposure / 100).toFixed(2)} EV
                    </div>
                  </div>

                  {/* Hotspots clickable tooltip on bottom corner */}
                  <div className="absolute bottom-6 right-6 font-mono text-[10px] text-white/60 pointer-events-auto z-10">
                    <div className="px-3 py-1.5 rounded bg-black/80 backdrop-blur border border-white/10 flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-indigo-400" />
                      <span>RENDER ESTIMATE: {activeConfig.renderTimeEstimate.split(":")[1]?.trim() || "Dynamic"}</span>
                    </div>
                  </div>
                </div>

                {/* Interactive Dynamic Interactive Prompt Input Bar (Bottom) */}
                <div className="p-4 bg-black/90 border-t border-white/[0.05] relative z-20">
                  <form onSubmit={handleGerativeRender} className="flex gap-4 items-center">
                    <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-brand-cyan">
                      <Terminal className="w-3.5 h-3.5" />
                    </div>
                    
                    <div className="flex-1 relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-brand-cyan">/prompt</span>
                      <input 
                        type="text"
                        value={promptInput}
                        onChange={(e) => setPromptInput(e.target.value)}
                        placeholder="Type standard prompt like: Create a brutalist metallic flight hangar..."
                        className="w-full bg-white/[0.02] active:bg-white/[0.04] focus:bg-white/[0.04] border border-white/[0.06] focus:border-white/20 pl-20 pr-4 py-3 rounded-xl font-mono text-xs text-white placeholder-white/30 transition-all focus:outline-none"
                      />
                    </div>

                    <button 
                      type="submit"
                      disabled={isRendering || !promptInput.trim()}
                      className="px-6 py-3 rounded-xl bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors disabled:opacity-20 flex items-center gap-2"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isRendering ? "animate-spin" : ""}`} />
                      Render Setup
                    </button>
                  </form>
                </div>
              </div>

              {/* Dynamic Workspace Post-Processing sliders */}
              <div className="glow-card rounded-2xl p-6 border border-white/[0.04] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6 bg-white/[0.01]">
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px] tracking-widest text-[#cfc4c5]">
                    <span>VOLUMETRIC FOG</span>
                    <span>{fogDensity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="90" 
                    value={fogDensity} 
                    onChange={(e) => setFogDensity(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                  />
                  <span className="block font-mono text-[9px] text-[#cfc4c5]/40">Scattering atmosphere thickness</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px] tracking-widest text-[#cfc4c5]">
                    <span>EXPOSURE SHUTTER</span>
                    <span>{(exposure / 100).toFixed(2)} EV</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="150" 
                    value={exposure} 
                    onChange={(e) => setExposure(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                  />
                  <span className="block font-mono text-[9px] text-[#cfc4c5]/40 font-light">Optical light intensity multiplier</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px] tracking-widest text-[#cfc4c5]">
                    <span>DEPTH OF FIELD</span>
                    <span>{depthOfField}mm</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="60" 
                    value={depthOfField} 
                    onChange={(e) => setDepthOfField(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                  />
                  <span className="block font-mono text-[9px] text-[#cfc4c5]/40">Aperture back focus separation</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px] tracking-widest text-[#cfc4c5]">
                    <span>CHROMATIC EDGE</span>
                    <span>{chromaticAberration}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="50" 
                    value={chromaticAberration} 
                    onChange={(e) => setChromaticAberration(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                  />
                  <span className="block font-mono text-[9px] text-[#cfc4c5]/40 font-light">Anamorphic secondary dispersion</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px] tracking-widest text-[#cfc4c5]">
                    <span>FLOATING DRIFT</span>
                    <span>{floatingDrift}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="180" 
                    value={floatingDrift} 
                    onChange={(e) => setFloatingDrift(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                  />
                  <span className="block font-mono text-[9px] text-[#cfc4c5]/40 font-light">Hero background speed/magnitude</span>
                </div>
              </div>
            </div>

            {/* Architectural Inspector Panel Area (Right - 4 columns) */}
            <div className="xl:col-span-4 flex flex-col gap-6">
              
              {/* Telemetry Matrix Panel */}
              <div className="glow-card rounded-2xl p-6 border border-white/[0.04] flex-1 flex flex-col justify-between bg-white/[0.01]">
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
                    <div className="flex items-center gap-2">
                      <Settings className="w-4 h-4 text-brand-cyan" />
                      <h4 className="font-mono text-xs uppercase tracking-widest text-white">Rendering Inspector</h4>
                    </div>
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#cfc4c5]/50">3D-MESH-SPECS</span>
                  </div>

                  {/* Inspector Fields */}
                  <div className="space-y-4 font-mono text-xs">
                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">SCENE IDENTIFIER</span>
                      <span className="text-white font-medium">{activeConfig.sceneName}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">CAMERA PERSPECTIVE ANGLE</span>
                      <span className="text-[#cfc4c5]">{activeConfig.cameraAngle}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">VOLUMETRIC BACKGLOW PROS</span>
                      <span className="text-[#cfc4c5]/90 line-clamp-3 leading-relaxed text-[11px]">{activeConfig.volumetricLighting}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">NOMINAL POLYGON STRUCTURE</span>
                      <span className="text-emerald-400 font-semibold">{activeConfig.polyCount}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">COLOUR LUT CODING</span>
                      <span className="text-[#cfc4c5]">{activeConfig.colorGrading}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-white/40 text-[10px] block">CALCULATION POWER DEMANDS</span>
                      <span className="text-white bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px] inline-block mt-0.5">
                        {activeConfig.renderTimeEstimate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Technical suggested improvements listing */}
                <div className="pt-6 border-t border-white/[0.05] mt-6 space-y-3">
                  <span className="font-mono text-[10px] text-brand-purple tracking-widest uppercase block">AI Scene suggestions</span>
                  <div className="space-y-2 text-[11px] text-[#cfc4c5]/75 leading-relaxed">
                    {activeConfig.suggestions.map((suggestion, idx) => (
                      <div key={idx} className="flex gap-2 items-start bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
                        <span className="font-medium text-brand-cyan shrink-0 mt-0.5">▪</span>
                        <span>{suggestion}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Material Customizer mini-playground */}
              <div className="glow-card rounded-2xl p-6 border border-white/[0.04] bg-white/[0.01]">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Layers3 className="w-4 h-4 text-brand-purple" />
                    <h4 className="font-mono text-xs uppercase tracking-widest text-white">Active Shader Node</h4>
                  </div>
                  <span className="font-mono text-[9px] text-white/30">MAT_NODES</span>
                </div>

                <div className="flex gap-1.5 mb-4">
                  {activeConfig.textures.map((tex, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveMaterialIndex(index)}
                      className={`flex-1 py-1.5 rounded text-[10px] font-mono transition-all border ${
                        activeMaterialIndex === index
                          ? "bg-brand-purple/20 border-brand-purple text-white font-medium"
                          : "bg-white/[0.02] border-white/5 text-white/40 hover:text-white"
                      }`}
                    >
                      Node {index + 1}
                    </button>
                  ))}
                </div>

                {/* Selected Node Details editing */}
                {activeConfig.textures[activeMaterialIndex] && (
                  <div className="space-y-3 font-mono text-xs bg-white/[0.01] p-3 rounded-xl border border-white/[0.03]">
                    <div className="flex justify-between items-center">
                      <span className="text-white/40 text-[9px] uppercase tracking-wider">ELEMENT LABEL</span>
                      <span className="text-white font-medium">{activeConfig.textures[activeMaterialIndex].name}</span>
                    </div>

                    <div className="space-y-1.5" id={`roughness-control-node-${activeMaterialIndex}`}>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-white/40">ROUGHNESS FACTOR</span>
                        <span className="text-brand-cyan">{activeConfig.textures[activeMaterialIndex].roughness}</span>
                      </div>
                      <input 
                        type="range"
                        min="0.00"
                        max="1.00"
                        step="0.01"
                        value={parseFloat(activeConfig.textures[activeMaterialIndex].roughness) || 0}
                        onChange={(e) => handleMaterialChange(activeMaterialIndex, "roughness", parseFloat(e.target.value).toFixed(2))}
                        className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                        id={`roughness-slider-node-${activeMaterialIndex}`}
                      />
                    </div>

                    <div className="space-y-1.5" id={`metallic-control-node-${activeMaterialIndex}`}>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-white/40">METALLIC COATING</span>
                        <span className="text-brand-purple">{activeConfig.textures[activeMaterialIndex].metallic}</span>
                      </div>
                      <input 
                        type="range"
                        min="0.00"
                        max="1.00"
                        step="0.01"
                        value={parseFloat(activeConfig.textures[activeMaterialIndex].metallic) || 0}
                        onChange={(e) => handleMaterialChange(activeMaterialIndex, "metallic", parseFloat(e.target.value).toFixed(2))}
                        className="w-full accent-white bg-white/10 h-1 rounded-full cursor-pointer"
                        id={`metallic-slider-node-${activeMaterialIndex}`}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* AI Creative Assistant Hub Card */}
              <div id="ai-creative-hub-panel" className="glow-card rounded-2xl p-6 border border-white/[0.04] bg-white/[0.01] flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-cyan animate-pulse" />
                    <h4 className="font-mono text-xs uppercase tracking-widest text-white">AI Creative Hub</h4>
                  </div>
                  <span className="font-mono text-[9px] text-[#00cdac] px-2 py-0.5 rounded bg-[#00cdac]/10 border border-[#00cdac]/20">NEURAL_ACTIVE</span>
                </div>

                {/* Sub-tabs header navigations */}
                <div className="flex bg-white/[0.02] border border-white/5 p-1 rounded-xl">
                  <button
                    onClick={() => { setAiActiveTab("chat"); }}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all ${
                      aiActiveTab === "chat" 
                        ? "bg-brand-purple/20 border border-brand-purple/30 text-white font-medium" 
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Copilot
                  </button>
                  <button
                    onClick={() => { setAiActiveTab("synth"); }}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all ${
                      aiActiveTab === "synth" 
                        ? "bg-brand-cyan/20 border border-brand-cyan/30 text-white font-medium" 
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Node Synth
                  </button>
                  <button
                    onClick={() => { setAiActiveTab("styles"); }}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all ${
                      aiActiveTab === "styles" 
                        ? "bg-white/10 text-white font-medium" 
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Infusions
                  </button>
                </div>

                {/* Sub-tab content blocks */}
                <div className="relative mt-2 min-h-[300px] flex flex-col justify-between">
                  {aiActiveTab === "chat" && (
                    <div className="flex flex-col flex-1 justify-between h-[300px]">
                      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 text-xs font-mono scrollbar-thin max-h-[230px]">
                        {chatHistory.map((chat, idx) => (
                          <div 
                            key={idx} 
                            className={`p-2.5 rounded-xl border leading-relaxed ${
                              chat.sender === "user" 
                                ? "bg-white/[0.02] border-white/10 text-white ml-6 text-right"
                                : "bg-[#8a2be2]/5 border-[#8a2be2]/15 text-[#cfc4c5]/90 mr-6"
                            }`}
                          >
                            <span className="text-[8px] block text-white/30 uppercase mb-1">
                              {chat.sender === "user" ? "ME" : "ORA_COPILOT"}
                            </span>
                            <span className="whitespace-pre-wrap">{chat.text}</span>
                          </div>
                        ))}
                        {isChatLoading && (
                          <div className="flex gap-2 items-center text-[10px] text-white/40 animate-pulse font-mono py-1">
                            <RefreshCw className="w-3 h-3 animate-spin text-brand-cyan" />
                            <span>Solving spatial equations...</span>
                          </div>
                        )}
                      </div>
                      <form onSubmit={handleSendChatMessage} className="flex gap-2 mt-2 pt-2 border-t border-white/[0.05]">
                        <input 
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="Ask visual assistant copilot..."
                          className="flex-1 bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-purple/50 font-mono"
                          disabled={isChatLoading}
                        />
                        <button 
                          type="submit"
                          disabled={isChatLoading || !chatInput.trim()}
                          className="px-3 rounded-xl bg-[#8a2be2] text-white hover:bg-[#9d4edd] transition-colors disabled:opacity-20 flex items-center justify-center shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  )}

                  {aiActiveTab === "synth" && (
                    <div className="space-y-4 font-mono text-xs flex flex-col justify-between h-[300px]">
                      <div className="space-y-3">
                        <p className="text-white/40 text-[10px] uppercase leading-relaxed">
                          Describe a material layout (e.g. wet obsidian metal, corroded gold, warm red terracotta). The ORA Engine will immediately output custom roughness and metallic attributes into Node {activeMaterialIndex + 1}!
                        </p>
                        
                        <form onSubmit={handleSynthesizeMaterial} className="space-y-3">
                          <div className="relative">
                            <input 
                              type="text"
                              value={materialPrompt}
                              onChange={(e) => setMaterialPrompt(e.target.value)}
                              placeholder="E.g. liquid hot gold, scratched chrome, rough mossy basalt..."
                              className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-3 py-2.5 pr-8 text-xs text-white focus:outline-none focus:border-brand-cyan/50 font-mono"
                              disabled={isSynthLoading}
                              id="material-synthesizer-prompt-input"
                            />
                            <Sparkles className="w-3.5 h-3.5 text-brand-cyan absolute right-2.5 top-3 animate-pulse" />
                          </div>
                          <button
                            type="submit"
                            disabled={isSynthLoading || !materialPrompt.trim()}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0071ec] to-[#00cdac] text-black font-semibold uppercase tracking-wider text-[10px] hover:opacity-90 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/10"
                            id="btn-material-synthesize-submit"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isSynthLoading ? "animate-spin" : ""}`} />
                            Synthesise Node {activeMaterialIndex + 1}
                          </button>
                        </form>
                      </div>

                      <div className="min-h-[70px] flex items-end">
                        {synthFeedback ? (
                          <div className="bg-white/[0.02] border border-white/5 p-3 rounded-xl text-[10px] text-brand-cyan leading-relaxed w-full flex items-start gap-2">
                            <span className="text-brand-cyan">⚙</span>
                            <span>{synthFeedback}</span>
                          </div>
                        ) : (
                          <p className="text-white/20 text-[9px] leading-normal uppercase">
                            ACTIVE SLOT DEFINED: Node {activeMaterialIndex + 1} shader layer is active for generative overrides.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {aiActiveTab === "styles" && (
                    <div className="space-y-3 font-mono text-xs flex flex-col justify-between h-[300px]">
                      <div>
                        <p className="text-white/40 text-[10px] uppercase mb-3">
                          Infuse exquisite cinematic styles into your active environment with one neural trigger:
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          <button
                            onClick={() => applyPresetStyle("Exquisite brutalist obsidian monolith temple carved of basalt slabs, galactic solar flares background, high cast shadow depths", "orbital_deck")}
                            className="p-2.5 text-left rounded-xl bg-white/[0.01] border border-white/5 hover:border-brand-purple/40 hover:bg-brand-purple/10 text-white/80 transition-all flex flex-col gap-1"
                            id="style-infuse-brutalist-basalt"
                          >
                            <span className="text-white font-semibold flex items-center gap-1">🌌 BRUTAL OBSIDIAN <span className="text-[8px] bg-brand-purple/20 text-brand-purple font-mono px-1 rounded">SOLITUDE</span></span>
                            <span className="text-[8px] text-[#cfc4c5]/40 leading-normal">Installs solar high-contrast basalt stone raytrace metrics</span>
                          </button>
                          <button
                            onClick={() => applyPresetStyle("Sleek holographic cyber rain alleyway, glowing dynamic billboard loops reflecting onto glossy wet cobblestone puddles", "cyberpunk_alley")}
                            className="p-2.5 text-left rounded-xl bg-white/[0.01] border border-white/5 hover:border-brand-cyan/40 hover:bg-brand-cyan/10 text-white/80 transition-all flex flex-col gap-1"
                            id="style-infuse-tokyo-neon"
                          >
                            <span className="text-brand-cyan font-semibold flex items-center gap-1">🌆 CYBERPUNK DRIZZLE <span className="text-[8px] bg-brand-cyan/20 text-brand-cyan font-mono px-1 rounded">TOKYO</span></span>
                            <span className="text-[8px] text-[#cfc4c5]/40 leading-normal">Pre-bakes high-gloss street wetness parameters</span>
                          </button>
                          <button
                            onClick={() => applyPresetStyle("High-pressure containment corridor of anodized steel alloys and warning lasers, liquid hot chrome leaking corridors", "scifi_corridor")}
                            className="p-2.5 text-left rounded-xl bg-white/[0.01] border border-white/5 hover:border-white/20 hover:bg-white/5 text-white/80 transition-all flex flex-col gap-1"
                            id="style-infuse-liquid-metal"
                          >
                            <span className="text-white font-semibold flex items-center gap-1">⚙️ LIQUID TITANIUM <span className="text-[8px] bg-white/10 text-white font-mono px-1 rounded">STEEL</span></span>
                            <span className="text-[8px] text-[#cfc4c5]/40 leading-normal">Applies low roughness, fully reflective metallic warning pipelines</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-white/20 text-[9px] leading-normal uppercase">
                        *Style swaps adjust background geometries and queue a new generation matrix.
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 2: LUXURIOUS STYLISH BENTO COMPONENT DETAILS */}
        <section id="features" className="mb-40 scroll-mt-24">
          <div className="mb-16 text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-xs text-brand-purple tracking-widest uppercase">02 / EMBEDDED ENGINE SYSTEM</span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-white">Intelligence at every layer.</h2>
            <p className="text-[#cfc4c5]/60 text-sm">Explore our fully integrated neural suite by selecting and interacting with each specific workspace node below.</p>
          </div>

          {/* Interactive Bento Master Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            
            {/* Interactive feature details visual widget (Span 7) */}
            <div className="md:col-span-7 glow-card rounded-2xl p-8 border border-white/[0.04] bg-[#09090b]/80 flex flex-col justify-between overflow-hidden relative group min-h-[460px]">
              
              {/* Glow background behind play container */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-cyan/[0.02] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

              <div className="relative z-10 w-full">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-white/40" />
                    <span className="font-mono text-[10px] tracking-widest text-[#86868B] uppercase">REAL-TIME SANDBOX SIMULATION_ENV</span>
                  </div>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-white/80 tracking-wider uppercase font-semibold">Active module feedback</span>
                </div>

                {/* Interactive modules depending on selection */}
                {selectedFeatureId === "modelling" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-display text-2xl font-semibold text-white">Interactive Retopology Quad Optimizer</h4>
                      <p className="text-xs text-[#cfc4c5]/70 leading-relaxed">Adjust retopology optimization iteration slider to simulate real-time quad aligning on continuous vector loops.</p>
                    </div>

                    {/* Virtual retopologizer canvas slider */}
                    <div className="p-6 rounded-xl bg-black/40 border border-white/[0.04] space-y-4 font-mono text-xs">
                      <div className="flex justify-between items-center text-[10px] text-white/40">
                        <span>SUITE: neural_topology_reconstruct.sh</span>
                        <span className="text-emerald-400">STATE: LOOP_OPTIMAL</span>
                      </div>
                      
                      {/* Virtual vector visual placeholder */}
                      <div className="h-28 bg-[#0A0A0B] rounded-lg border border-white/5 relative flex items-center justify-center overflow-hidden">
                        
                        {/* Simulated lines */}
                        <div className="absolute inset-x-0 h-[1px] bg-white/10 top-1/4" />
                        <div className="absolute inset-x-0 h-[1px] bg-white/10 top-2/4" />
                        <div className="absolute inset-x-0 h-[1px] bg-white/10 top-3/4" />
                        <div className="absolute inset-y-0 w-[1px] bg-white/10 left-1/4" />
                        <div className="absolute inset-y-0 w-[1px] bg-white/10 left-2/4" />
                        <div className="absolute inset-y-0 w-[1px] bg-white/10 left-3/4" />

                        {/* Aligning rings */}
                        <motion.div 
                          className="w-16 h-16 rounded-full border border-dashed border-brand-cyan absolute"
                          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
                          transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                        />
                        <motion.div 
                          className="w-24 h-24 rounded-full border border-brand-purple/40 absolute"
                          animate={{ scale: [1.1, 0.9, 1.1], rotate: [360, 180, 0] }}
                          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                        />

                        {/* Interactive particles showing alignments */}
                        <span className="font-mono text-[9px] text-[#cfc4c5]/30">QUAD INDEX: [1,240,500 vertices synced]</span>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-white/40 text-[10px]">RECONSTRUCT LOOPS QUALITY</span>
                        <div className="flex gap-2">
                          <span className="px-2 py-1 rounded bg-white/[0.04] border border-white/10 text-[9px] text-[#F5F5F7] font-bold">QUAD-FLOW</span>
                          <span className="px-2 py-1 rounded bg-white/[0.02] border border-white/5 text-[9px] text-[#86868B] font-bold">16-BIT PARALLEL</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedFeatureId === "timeline" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-display text-2xl font-semibold text-white">Dynamic Trajectory Keyframe Spline</h4>
                      <p className="text-xs text-[#cfc4c5]/70 leading-relaxed">Animate organic trajectories by reviewing the deep physical solver interpolation spline model.</p>
                    </div>

                    {/* Spline drawing mini-playground */}
                    <div className="p-6 rounded-xl bg-black/40 border border-white/[0.04] space-y-4">
                      <div className="h-28 bg-[#0A0A0B] rounded-lg border border-white/5 relative flex items-center justify-center overflow-hidden">
                        
                        {/* Animated curve drawing inside actual workspace */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 112">
                          <motion.path 
                            d="M 20,80 Q 150,10 250,90 T 380,30" 
                            fill="none" 
                            stroke="url(#purple-cyan-gradient)" 
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          />
                          <defs>
                            <linearGradient id="purple-cyan-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#0071ec" />
                              <stop offset="100%" stopColor="#8a2be2" />
                            </linearGradient>
                          </defs>
                        </svg>

                        {/* Dynamic point on spline trajectory moving */}
                        <motion.div 
                          className="w-3.5 h-3.5 rounded-full bg-white border-2 border-brand-cyan shadow-xl absolute z-10"
                          animate={{ 
                            x: [-170, -40, 60, 180, -170],
                            y: [24, -26, 34, -18, 24]
                          }}
                          transition={{ 
                            duration: 5, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                          }}
                        />

                        {/* Background ticks */}
                        <div className="absolute right-4 bottom-4 font-mono text-[9px] text-white/30">BEZIER SOLVE: EASE-IN-OUT</div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-white/40">INTERPOLATION PHYSICS SHIFT</span>
                        <div className="flex gap-2">
                          <span className="text-brand-cyan">HERMITE_C2_CONTINUITY</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedFeatureId === "rigging" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-display text-2xl font-semibold text-white">Zonally Weighted Biomechanical Skeleton</h4>
                      <p className="text-xs text-[#cfc4c5]/70 leading-relaxed">Review automatic weighted painting joints. Select preset motion weights to inspect joint stress vectors.</p>
                    </div>

                    <div className="p-6 rounded-xl bg-black/40 border border-white/[0.04] space-y-4 font-mono text-xs">
                      
                      {/* Skeletal wireframe avatar */}
                      <div className="h-28 bg-[#0A0A0B] rounded-lg border border-white/5 relative flex items-center justify-center overflow-hidden gap-8">
                        {/* Center core joint vector skeleton list */}
                        <div className="relative w-12 h-20 border border-white/10 rounded-full flex flex-col items-center justify-around py-2">
                          <motion.div className="w-2.5 h-2.5 rounded-full bg-brand-cyan" animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2 }} title="Head Core" />
                          <div className="w-1.5 h-1.5 rounded-full bg-white/40" title="Chest Node" />
                          <div className="w-2 h-2 rounded-full bg-brand-purple" title="Centroid Core" />
                          <div className="w-1.5 h-1.5 rounded-full bg-white/40" title="Hips Joint" />
                        </div>

                        <div className="text-left space-y-1">
                          <div className="text-[10px] text-white/30">AUTORIG SOLVER METRICS</div>
                          <div className="text-brand-cyan flex items-center gap-1.5 text-[11px] font-semibold">
                            <Check className="w-3.5 h-3.5" /> 18 MAIN JOINT NODES LOCATED
                          </div>
                          <div className="text-brand-purple text-[10px]">WEIGHTING COMPLETED IN 0.04s</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedFeatureId === "optimisation" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-display text-2xl font-semibold text-white">Progressive Polygon Triangle Decimation</h4>
                      <p className="text-xs text-[#cfc4c5]/70 leading-relaxed">Slide the decimator node target values. Watch polygon tris structures collapse dynamically relative to storage weights.</p>
                    </div>

                    {/* Polycount interactive collapse slider */}
                    <div className="p-6 rounded-xl bg-black/40 border border-white/[0.04] space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between font-mono text-[10px] text-white/45">
                          <span>DECIMATION TARGET</span>
                          <span className="text-white/90">Ratio: 12.5 : 1</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 relative">
                          <div className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-neutral-300 to-white/70 rounded-full" style={{ width: "85%" }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 font-mono text-[10px] pt-2 border-t border-white/5">
                        <div>
                          <span className="block text-white/30">ORIGINAL RESOLUTION</span>
                          <span className="text-[#cfc4c5]">2,410,000 Tris</span>
                        </div>
                        <div>
                          <span className="block text-white/30">DECIMATION ARCHITECT</span>
                          <span className="text-emerald-400 font-semibold">145,200 Tris (Optimal VRAM)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Dynamic explanations footer details with technical metric metrics */}
              <div className="relative z-10 pt-8 border-t border-white/[0.05] mt-8 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1 max-w-md">
                  <span className="font-mono text-[9px] text-[#cfc4c5]/40 block uppercase tracking-wide">ARCHITECTURE SPECIFICATION DETAILS</span>
                  <p className="text-xs text-[#cfc4c5]/80 leading-relaxed">
                    {BENTO_FEATURES.find(f => f.id === selectedFeatureId)?.detailedExplanation}
                  </p>
                </div>

                <div className="shrink-0 bg-white/[0.02] border border-white/[0.06] p-3 rounded-xl flex items-center gap-2.5">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <div>
                    <span className="block font-mono text-[9px] text-white/30">SOLVER EFFICIENCY</span>
                    <span className="font-mono text-xs text-white uppercase tracking-wider">{BENTO_FEATURES.find(f => f.id === selectedFeatureId)?.technicalMetric}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Feature Selectors list (Span 5) */}
            <div className="md:col-span-5 flex flex-col gap-4">
              {BENTO_FEATURES.map((feat) => (
                <div 
                  key={feat.id}
                  onClick={() => setSelectedFeatureId(feat.id)}
                  className={`glow-card rounded-2xl p-6 border transition-all duration-300 cursor-pointer text-left relative flex flex-col justify-between ${
                    selectedFeatureId === feat.id
                      ? "bg-white/[0.03] border-brand-cyan/40 shadow-[0_4px_30px_rgba(0,113,236,0.06)] scale-[1.01]"
                      : "bg-[#09090b]/40 border-white/[0.03] hover:border-white/10"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] tracking-widest text-white/40">{feat.subtitle}</span>
                      <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-white/80 tracking-wider font-semibold">
                        {feat.badge}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-bold text-white tracking-tight flex items-center gap-2">
                        {feat.title}
                        {selectedFeatureId === feat.id && <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-pulse" />}
                      </h3>
                      <p className="text-xs text-[#cfc4c5]/70 leading-relaxed font-light">{feat.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[10px] mt-4 pt-4 border-t border-white/[0.04]">
                    <span className="text-white/30">CORE SOLVER</span>
                    <span className="text-[#cfc4c5] group-hover:text-white flex items-center gap-1">
                      Inspect telemetry <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* SECTION 3: SUBSCRIPTION TAILORING DYNAMIC CONTROLLER */}
        <section id="tailoring" className="mb-40 scroll-mt-24">
          <div className="flex flex-col lg:flex-row items-start justify-between mb-16 gap-6 border-b border-white/[0.04] pb-6">
            <div>
              <span className="font-mono text-xs text-brand-cyan tracking-widest uppercase">03 / DEDICATED WORKSTATION ALLOCATIONS</span>
              <h2 className="font-display text-4xl font-bold tracking-tight text-white mt-1">Resource Workspace Tailoring</h2>
              <p className="text-[#cfc4c5]/60 text-sm mt-1">ORA scales to match your pipeline demands. Use our predictive controller below to tailor dedicated nodes and secure instant access queues.</p>
            </div>
            
            <span className="font-mono text-[10px] px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#cfc4c5]/60 block shrink-0">
              PREDICTIVE BILLING ENGINE v2
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Dynamic visual slider inputs (Span 7) */}
            <div className="lg:col-span-7 glow-card rounded-2xl p-8 border border-white/[0.04] bg-[#09090b]/40 flex flex-col justify-between gap-8">
              
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-brand-cyan" />
                    <h3 className="font-mono text-xs uppercase tracking-widest text-white">Resource Parameters Adjustments</h3>
                  </div>
                  <span className="font-mono text-[9px] text-white/30">SLIDERS_CORE</span>
                </div>

                {/* Slider 1: GPU Dedicated Allocation Hours */}
                <div className="space-y-3">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-white/60">DEDICATED CLOUD RENDERING</span>
                    <span className="text-brand-cyan font-bold">{gpuHours} Hours / Month</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="300" 
                    step="10"
                    value={gpuHours} 
                    onChange={(e) => setGpuHours(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1.5 rounded-full cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[9px] text-[#cfc4c5]/40 leading-relaxed">
                    <span>Low density render tests</span>
                    <span>Massive H100 GPU deep pipeline baking</span>
                  </div>
                </div>

                {/* Slider 2: Encrypted Cloud Storage Tier */}
                <div className="space-y-3">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-white/60">ENCRYPTED SSD DRIVE CAPACITY</span>
                    <span className="text-brand-purple font-bold">{cloudStorage} Terabytes</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="10.0" 
                    step="0.5"
                    value={cloudStorage} 
                    onChange={(e) => setCloudStorage(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1.5 rounded-full cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[9px] text-[#cfc4c5]/40 leading-relaxed">
                    <span>500 GB Individual SSD Folder</span>
                    <span>10.0 TB Studio Collective Drive</span>
                  </div>
                </div>

                {/* Slider 3: Parallel Virtual Nodes */}
                <div className="space-y-3">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-white/60">PARALLEL ACTIVE COMPUTE NODES</span>
                    <span className="text-emerald-400 font-bold">{nodeSpeed} Active Nodes</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="8" 
                    step="1"
                    value={nodeSpeed} 
                    onChange={(e) => setNodeSpeed(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1.5 rounded-full cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[9px] text-[#cfc4c5]/40 leading-relaxed">
                    <span>1 Dedicated Ray Node</span>
                    <span>8 Cluster Nodes concurrently running</span>
                  </div>
                </div>
              </div>

              {/* Secure certifications details */}
              <div className="pt-6 border-t border-white/[0.05] flex items-center gap-4 text-xs font-mono text-white/40">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>ALL COMPUTE ALLOCATIONS INCLUDE MULTI-NODE REDUNDANCY AND ISO-9005 CERTIFIED SECURITY SHELTERS.</span>
              </div>
            </div>

            {/* Simulated Tier Pricing Projection (Span 5) */}
            <div className="lg:col-span-5 glow-card rounded-2xl p-8 border border-white/[0.04] bg-[#09090b]/80 flex flex-col justify-between gap-8 relative overflow-hidden">
              {/* Highlight gradient background */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-purple/[0.04] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

              <div className="relative z-10 space-y-6">
                <div className="space-y-1">
                  <span className="font-mono text-[9px] tracking-widest text-brand-cyan block uppercase">tailored resource cost</span>
                  <h3 className="font-display text-xl font-bold text-white tracking-tight">Active Computational Quote</h3>
                  <p className="text-xs text-[#cfc4c5]/70 leading-relaxed">This dynamic price is calculated matching predicted pipeline demands against currently online H100 cluster capabilities.</p>
                </div>

                {/* Animated large pricing display */}
                <div className="py-6 border-y border-white/[0.05] flex items-baseline gap-2 font-mono">
                  <span className="text-white/40 text-2xl font-light">£</span>
                  <span className="text-white text-5xl md:text-6xl font-bold tracking-tight">{customTierPrice}</span>
                  <span className="text-white/40 text-xs">/ month (GBP)</span>
                </div>

                {/* Subscriptions perks details bullet list */}
                <div className="space-y-3 font-mono text-xs text-[#cfc4c5]/80">
                  <div className="flex justify-between">
                    <span>DEDICATED RAY-TIME QUOTA:</span>
                    <span className="text-white font-medium">{gpuHours} hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ENCRYPTED SSD VAULT LEVEL:</span>
                    <span className="text-white font-medium">{cloudStorage} TB NVMe</span>
                  </div>
                  <div className="flex justify-between">
                    <span>REACTIVE ACTIVE CLUSTERS:</span>
                    <span className="text-white font-medium">{nodeSpeed} clusters parallel</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SUPPORT PASS LEVEL:</span>
                    <span className="text-emerald-400 font-semibold">Priority instant queue</span>
                  </div>
                </div>
              </div>

              {/* Waitlist register triggers inside pricing card */}
              <div className="relative z-10 pt-6">
                {!isSignedUp ? (
                  <form onSubmit={handleWaitlistSubmit} className="space-y-2.5">
                    <span className="font-mono text-[9px] text-[#cfc4c5]/40 block uppercase tracking-wide">SECURE WAITING LIST SPOT</span>
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        required
                        placeholder="Type personal email address..."
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                        className="flex-1 bg-white/[0.02] active:bg-white/[0.04] focus:bg-white/[0.04] border border-white/[0.06] focus:border-white/20 px-4 py-2.5 rounded-xl font-mono text-xs text-white placeholder-white/30 transition-all focus:outline-none"
                      />
                      <button 
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-white text-black font-semibold font-mono text-xs hover:bg-neutral-200 transition-colors shrink-0"
                      >
                        Reserve
                      </button>
                    </div>
                  </form>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1.0 }}
                    className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl space-y-2"
                  >
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase">
                      <Check className="w-4 h-4" /> Allocated
                    </div>
                    <p className="font-mono text-[10px] text-emerald-300 leading-relaxed">{signUpSuccessMsg}</p>
                  </motion.div>
                )}
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 4: CINEMATIC AMBIENCE GENERATOR (SOUNDSCAPE) */}
        <section id="ambience" className="mb-40 scroll-mt-24">
          <div className="glow-card rounded-3xl p-8 md:p-12 border border-white/[0.04] bg-gradient-to-br from-[#09090b]/90 to-[#121214]/60 relative overflow-hidden">
            {/* Background design accents */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-cyan/[0.02] rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6 flex flex-col items-center">
              <span className="font-mono text-xs text-brand-cyan tracking-widest uppercase">04 / CREATOR HEALTH & ATMOSPHERE</span>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                Immerse into heavy <br className="hidden sm:block"/>
                computational tranquility.
              </h2>
              <p className="text-[#cfc4c5]/70 text-sm md:text-base font-light max-w-xl">
                True creative visionaries thrive in sensory precision. Toggle our low-frequency mathematical hum drone simulator inside this browser window to isolate distracting real-world frequencies.
              </p>

              {/* Ambient Drone controller buttons */}
              <div className="pt-6 w-full max-w-md space-y-6">
                
                {/* Audio visual simulated frequency waves representation */}
                <div className="h-12 flex items-end justify-center gap-1.5 px-6">
                  {[...Array(15)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="bg-gradient-to-t from-blue-500 to-indigo-500 w-1.5 rounded-full"
                      animate={{ 
                        height: isAmbientPlaying 
                          ? [
                              "15%", 
                              `${20 + Math.sin(i * 1.4) * 50}%`, 
                              `${40 + Math.cos(i * 0.9) * 35}%`, 
                              "15%"
                            ] 
                          : "10%" 
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 1.5 + (i % 3) * 0.3,
                        ease: "easeInOut" 
                      }}
                    />
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={toggleAmbientSound}
                    className={`px-8 py-4 rounded-full font-mono text-xs font-semibold uppercase tracking-widest transition-all duration-300 flex items-center gap-2 border ${
                      isAmbientPlaying
                        ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        : "bg-white text-black border-white hover:bg-neutral-200"
                    }`}
                  >
                    {isAmbientPlaying ? (
                      <>
                        <VolumeX className="w-4 h-4 shrink-0" />
                        Disengage dronescape
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 shrink-0" />
                        Engage dronescape hum
                      </>
                    )}
                  </button>

                  {/* Volume slide inside ambience soundscape */}
                  {isAmbientPlaying && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 bg-white/5 px-4 py-3 rounded-full border border-white/10 shrink-0 select-none"
                    >
                      <span className="font-mono text-[9px] text-white/40 uppercase">VOLUME:</span>
                      <input 
                        type="range" 
                        min="5" 
                        max="80" 
                        value={ambientVolume} 
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        className="accent-white bg-white/10 w-24 h-1 rounded-full cursor-pointer"
                      />
                      <span className="font-mono text-[10px] text-white/80 min-w-8 text-right">{ambientVolume}%</span>
                    </motion.div>
                  )}
                </div>

                <div className="font-mono text-[10px] text-white/30 text-center tracking-normal">
                  *Uses raw procedural Web Audio API Sawtooth synthesisers filtered safely below 95Hz to simulate high-density server fan isolation loops.
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Cinematic minimalist apple-level footer */}
      <footer className="w-full py-20 bg-[#0A0A0B] border-t border-white/[0.06] text-white/40">
        <div className="max-w-7xl mx-auto px-12 grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Logo column */}
          <div className="md:col-span-2 space-y-4 text-left">
            <div className="font-display font-semibold text-xl tracking-tighter uppercase text-[#F5F5F7] flex items-center gap-3">
              <span className="w-1 h-5 bg-[#F5F5F7] rounded-full inline-block"></span>
              ORA
            </div>
            <p className="text-xs text-[#86868B] leading-relaxed max-w-sm">
              Creative modelling, biomechanical auto-rigging synthesis, and low-latency rendering. Designed for visionary digital agencies seeking edge computing performance.
            </p>
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#86868B]/40">© 2026 ORA AI LABS INC. ALL RIGHTS RESERVED.</p>
          </div>

          {/* Links column 1 */}
          <div className="space-y-4 text-left font-mono text-xs">
            <span className="text-white text-[10px] tracking-widest font-semibold block uppercase">ENGINE PROTOCOLS</span>
            <ul className="space-y-2.5">
              <li><a href="#workspace" className="hover:text-white transition-colors">Workspace Deferred</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Retopology Shader Nodes</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Biomechanical Rigs</a></li>
              <li><a href="#tailoring" className="hover:text-white transition-colors">GPU H100 Node metrics</a></li>
            </ul>
          </div>

          {/* Links column 2 */}
          <div className="space-y-4 text-left font-mono text-xs">
            <span className="text-white text-[10px] tracking-widest font-semibold block uppercase">PLATFORM CONNECTIONS</span>
            <ul className="space-y-2.5">
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1">Twitter / X <ExternalLink className="w-3 h-3" /></a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1">LinkedIn Corp <ExternalLink className="w-3 h-3" /></a></li>
              <li><a href="#" className="hover:text-white">Privacy Allocation Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms of Computational Service</a></li>
            </ul>
          </div>

        </div>
      </footer>
    </div>
  );
}
