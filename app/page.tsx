// "use client";

// import { Sparkles } from "lucide-react";

// // Components
// import { useGenAd } from "./hooks/use-gen-ad";
// import { UploadZone } from "./components/gen-ad/upload-zone";
// import { ControlPanel } from "./components/gen-ad/control-panel";
// import { Toolbar } from "./components/gen-ad/toolbar";
// import { CanvasStage } from "./components/gen-ad/canvas-stage";

// export default function Home() {
//   const ad = useGenAd();

//   return (
//     <main className="min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-950 text-white flex flex-col items-center py-8 px-4">
      
//       {/* GLOBAL CSS */}
//       <style jsx global>{`
//         ::-webkit-scrollbar { width: 6px; }
//         ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
//         .scanner-line { will-change: top; transform: translateZ(0); animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
//         @keyframes scan { 0% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
//       `}</style>

//       {/* HEADER */}
//       <div className="text-center mb-8">
//         <h1 className="text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-purple-400 flex items-center justify-center gap-3">
//           <Sparkles className="text-cyan-400" /> GenAd Studio
//         </h1>
//       </div>

//       <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
//         {/* LEFT COLUMN: Controls */}
//         <div className="space-y-6">
//           <UploadZone 
//             image={ad.image} 
//             isProcessing={ad.isProcessing} 
//             loadingStage={ad.loadingStage} 
//             onFileSelect={ad.handleFile} 
//             onClear={() => ad.handleFile(null as any)} // Quick fix for clearing
//           />

//           <ControlPanel 
//             image={ad.image}
//             isProcessing={ad.isProcessing}
//             headline={ad.headline}
//             promptText={ad.promptText}
//             setPromptText={ad.setPromptText}
//             onGenerate={ad.handleGenerate}
//             onRegenerateBg={ad.handleRegenerateBg}
//           />
//         </div>

//         {/* RIGHT COLUMN: Canvas & Output */}
//         <div className="space-y-4">
          
//           <Toolbar 
//             historyCount={ad.history.length}
//             bgUrl={ad.bgUrl}
//             adRef={ad.adRef}
//             setTarget={ad.setTarget}
//             onUndo={ad.handleUndo}
//           />

//           <CanvasStage 
//             adRef={ad.adRef}
//             productImgRef={ad.productImgRef}
//             bgUrl={ad.bgUrl}
//             processedImage={ad.processedImage}
//             headline={ad.headline}
//             selectedFilter={ad.selectedFilter}
//             transform={ad.transform}
//             target={ad.target}
//             setTarget={ad.setTarget}
//             setTransform={ad.setTransform}
//             saveToHistory={ad.saveToHistory}
//           />

//           <SocialKit 
//             caption={ad.caption} 
//             hashtags={ad.hashtags} 
//           />

//           <FilterBar 
//             processedImage={ad.processedImage}
//             selectedFilter={ad.selectedFilter}
//             onSelectFilter={(f) => { ad.saveToHistory(); ad.setSelectedFilter(f); }}
//           />

//         </div>
//       </div>
//     </main>
//   );
// }





"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Loader2, Sparkles, Download, Move, RefreshCw, Undo2, Wand2, Type, ScanLine, X, Check, ZoomIn, RotateCw, Palette, Layers, Copy, Share2 } from "lucide-react";
import { removeBackground } from "@imgly/background-removal";
import { motion, AnimatePresence } from "framer-motion";
import html2canvas from "html2canvas";
import Moveable from "react-moveable";

// --- TYPES ---
interface TransformState {
  translate: [number, number];
  rotate: number;
  scale: [number, number];
}

interface HistoryStep {
  transform: TransformState;
  filter: string;
}

export default function Home() {
  // --- STATE ---
  const [image, setImage] = useState<File | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [bgUrl, setBgUrl] = useState<string | null>(null);

  // AI Data
  const [headline, setHeadline] = useState("");
  const [promptText, setPromptText] = useState("");

  // Editor State
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const moveableRef = useRef<Moveable>(null);

  // Transform State (Position, Scale, Rotate)
  const [transform, setTransform] = useState<TransformState>({
    translate: [0, 0],
    rotate: 0,
    scale: [1, 1],
  });

  // History Stack (Undo Logic)
  const [history, setHistory] = useState<HistoryStep[]>([]);

  // UI State
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isEditingHeadline, setIsEditingHeadline] = useState(false);
  const [tempHeadline, setTempHeadline] = useState("");

  const adRef = useRef<HTMLDivElement>(null);
  const productImgRef = useRef<HTMLImageElement>(null);

  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);

  // --- FILTERS ---
  const filters = [
    { name: "None", value: "none" },
    { name: "Vivid", value: "contrast(1.2) saturate(1.3)" },
    { name: "Warm", value: "sepia(0.3) contrast(1.1)" },
    { name: "Cool", value: "hue-rotate(180deg) opacity(0.9)" },
    { name: "B&W", value: "grayscale(1)" },
    { name: "Vintage", value: "sepia(0.6) contrast(0.8)" },
  ];

  // --- UNDO LOGIC ---
  const saveToHistory = () => {
    setHistory(prev => [...prev, { transform: { ...transform }, filter: selectedFilter }]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setTransform(previous.transform);
    setSelectedFilter(previous.filter);
    setHistory(prev => prev.slice(0, -1)); // Remove last step
  };

  // --- LOADING ANIMATION FIX ---
  // We use a CSS class for the scanner to try and keep it running on the compositor thread
  const loadingMessages = [
    "Initializing Neural Engine...", "Scanning Pixel Data...", "Removing Background Noise...",
    "Analyzing Light & Angles...", "Dreaming up Concepts...", "Finalizing Composition..."
  ];

  useEffect(() => {
    if (!isProcessing) return;
    let i = 0;
    const interval = setInterval(() => {
      setLoadingStage(loadingMessages[i % loadingMessages.length]);
      i++;
    }, 800); // Faster updates
    return () => clearInterval(interval);
  }, [isProcessing]);

  // --- FILE HANDLING ---
  const handleFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      setProcessedImage(null);
      setBgUrl(null);
      setHeadline("");
      setPromptText("");
      // Reset Editor
      setTransform({ translate: [0, 0], rotate: 0, scale: [1, 1] });
      setHistory([]);
      setSelectedFilter("none");
    }
  };

  // --- GENERATE ---
  const generateBackground = (prompt: string) => {
    const cleanPrompt = encodeURIComponent(prompt + " cinematic lighting, 8k, product photography, minimal");
    const seed = Math.floor(Math.random() * 1000000);
    return `https://image.pollinations.ai/prompt/${cleanPrompt}?nologo=true&width=1024&height=1024&seed=${seed}`;
  };

  const handleGenerate = () => {
    if (!image) return;
    setIsProcessing(true);
    setBgUrl(null);
    setLoadingStage("Initializing...");

    // Increased timeout to 300ms to allow the Scanner Animation to fully render before CPU locks up
    setTimeout(async () => {
      try {
        const blob = await removeBackground(image);
        const cutoutUrl = URL.createObjectURL(blob);
        setProcessedImage(cutoutUrl);

        const formData = new FormData();
        formData.append("image", image);

        const response = await fetch("/api/analyze", { method: "POST", body: formData });
        if (!response.ok) throw new Error("Analysis failed");
        const data = await response.json();

        setHeadline(data.headline);
        setPromptText(data.backgroundPrompt);
        setCaption(data.caption);
        setHashtags(data.hashtags);

        if (data.backgroundPrompt) {
          setBgUrl(generateBackground(data.backgroundPrompt));
        }
      } catch (error) {
        console.error(error);
        alert("Something went wrong.");
      } finally {
        setIsProcessing(false);
        // Set target for Moveable once image is ready
        setTimeout(() => setTarget(productImgRef.current), 500);
      }
    }, 300);
  };

  // --- DOWNLOAD ---
  const handleDownload = async () => {
    if (!adRef.current) return;
    // Temporarily hide the Moveable controls before screenshot
    const wasTarget = target;
    setTarget(null);

    setTimeout(async () => {
      try {
        const canvas = await html2canvas(adRef.current!, {
          useCORS: true,
          scale: 2,
          backgroundColor: null,
          ignoreElements: (element) => element.classList.contains('moveable-control-box'),
        });
        const link = document.createElement("a");
        link.download = "gen-ad-creative.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      } catch (err) {
        console.error(err);
      } finally {
        setTarget(wasTarget); // Restore controls
      }
    }, 100);
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-950 text-white flex flex-col items-center py-8 px-4">

      {/* 1. CSS FOR SCANNER & SCROLLBAR */}
      <style jsx global>{`
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
        
        /* Force Hardware Acceleration for Scanner to prevent freezing */
        .scanner-line {
          will-change: top;
          transform: translateZ(0); 
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>

      {/* HEADER */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-purple-400 flex items-center justify-center gap-3">
          <Sparkles className="text-cyan-400" /> GenAd Studio
        </h1>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

        {/* LEFT COLUMN: Controls */}
        <div className="space-y-6">
          {/* Upload Area */}
          <div className="relative h-64 rounded-3xl border-2 border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center overflow-hidden">
            {image ? (
              <div className="relative w-full h-full p-4">
                <img src={URL.createObjectURL(image)} className="w-full h-full object-contain opacity-50" alt="Preview" />

                {/* IMPROVED SCANNER */}
                {isProcessing && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px]">
                    <div className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.8)] scanner-line" />
                    <p className="mt-8 text-cyan-400 font-mono text-sm tracking-widest animate-pulse bg-black/50 px-3 py-1 rounded-full">
                      {loadingStage}
                    </p>
                  </div>
                )}

                {!isProcessing && (
                  <button onClick={() => setImage(null)} className="absolute top-2 right-2 bg-black/50 p-2 rounded-full hover:bg-red-500 transition-colors z-30">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <label className="flex flex-col items-center cursor-pointer p-8 w-full h-full justify-center">
                <Upload className="w-10 h-10 text-cyan-400 mb-4" />
                <span className="font-bold text-slate-300">Upload Product</span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </label>
            )}
          </div>

          <button onClick={handleGenerate} disabled={!image || isProcessing} className="w-full py-4 bg-linear-to-r from-cyan-600 to-blue-600 rounded-2xl font-bold text-lg shadow-xl hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2">
            {isProcessing ? <Loader2 className="animate-spin" /> : <Wand2 />}
            {isProcessing ? "Processing..." : "Generate Magic"}
          </button>

          {/* Prompt Editor */}
          {headline && (
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center text-xs text-cyan-400 font-bold uppercase">
                <span>AI Controls</span>
                <button onClick={() => { setBgUrl(null); setTimeout(() => setBgUrl(generateBackground(promptText)), 100); }} className="flex items-center gap-1 hover:text-white"><RefreshCw className="w-3 h-3" /> Regenerate BG</button>
              </div>
              <textarea
                value={promptText} onChange={(e) => setPromptText(e.target.value)}
                className="w-full bg-slate-800 border-none rounded-xl p-3 text-sm focus:ring-1 focus:ring-cyan-500 h-20 resize-none"
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Canvas & Editors */}
        <div className="space-y-4">

          {/* Toolbar */}
          <div className="flex justify-between items-center bg-slate-900/80 p-2 rounded-xl border border-slate-700 backdrop-blur">
            <div className="flex items-center gap-2">
              <button onClick={handleUndo} disabled={history.length === 0} className="p-2 hover:bg-slate-700 rounded-lg disabled:opacity-30 transition-colors" title="Undo">
                <Undo2 className="w-5 h-5 text-slate-300" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-1" />
              <span className="text-xs text-slate-500 font-mono">
                {history.length > 0 ? `${history.length} changes` : "No changes"}
              </span>
            </div>

            {bgUrl && <button onClick={handleDownload} className="bg-cyan-500 text-black px-4 py-1.5 rounded-lg font-bold text-sm hover:bg-cyan-400">Download</button>}
          </div>

          {/* MAIN CANVAS */}
          <div
            ref={adRef}
            className="relative aspect-square w-full bg-[#0f172a] rounded-xl overflow-hidden shadow-2xl border border-slate-800"
          >
            {bgUrl ? (
              <img src={bgUrl} className="absolute inset-0 w-full h-full object-cover pointer-events-none" crossOrigin="anonymous" alt="BG" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-sm">Waiting for generation...</div>
            )}

            {processedImage && (
              <>
                <img
                  ref={productImgRef}
                  src={processedImage}
                  className="absolute cursor-grab active:cursor-grabbing w-[50%] top-[25%] left-[25%]"
                  style={{
                    filter: selectedFilter,
                    transform: `translate(${transform.translate[0]}px, ${transform.translate[1]}px) rotate(${transform.rotate}deg) scale(${transform.scale[0]}, ${transform.scale[1]})`
                  }}
                  crossOrigin="anonymous"
                  alt="Product"
                  // Click to select this as target
                  onClick={() => setTarget(productImgRef.current)}
                />

                {/* MOVEABLE CONTROLLER */}
                <Moveable
                  target={target}
                  draggable={true}
                  throttleDrag={0}
                  startDragRotate={0}
                  throttleDragRotate={0}
                  zoomable={true}
                  origin={false}
                  padding={{ left: 0, top: 0, right: 0, bottom: 0 }}
                  className="moveable-control-box"
                  rotationPosition={"top"}

                  // EVENTS
                  onDragStart={saveToHistory}
                  onDrag={e => {
                    // FIX 1: Add 'as [number, number]'
                    const translate = e.beforeTranslate as [number, number];
                    setTransform(prev => ({ ...prev, translate }));
                    e.target.style.transform = `translate(${translate[0]}px, ${translate[1]}px) rotate(${transform.rotate}deg) scale(${transform.scale[0]}, ${transform.scale[1]})`;
                  }}
                  onRotateStart={saveToHistory}
                  onRotate={e => {
                    setTransform(prev => ({ ...prev, rotate: e.beforeRotate }));
                    e.target.style.transform = `translate(${transform.translate[0]}px, ${transform.translate[1]}px) rotate(${e.beforeRotate}deg) scale(${transform.scale[0]}, ${transform.scale[1]})`;
                  }}
                  onScaleStart={saveToHistory}
                  onScale={e => {
                    const scale = e.scale as [number, number]; // FIX 2: Add assertion here too
                    setTransform(prev => ({ ...prev, scale }));
                    e.target.style.transform = `translate(${e.drag.beforeTranslate[0]}px, ${e.drag.beforeTranslate[1]}px) rotate(${transform.rotate}deg) scale(${scale[0]}, ${scale[1]})`;
                  }}
                />
              </>
            )}

            {/* Headline */}
            {headline && bgUrl && (
              <div className="absolute bottom-0 inset-x-0 p-8 pt-32 bg-linear-to-t from-black/90 to-transparent pointer-events-none">
                <h2 className="text-white text-3xl font-bold text-center font-serif drop-shadow-lg">{headline}</h2>
              </div>
            )}
          </div>

          {/* SOCIAL MEDIA KIT */}
          {caption && (
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 mt-6">
              <h3 className="text-cyan-400 font-bold uppercase text-xs mb-4 flex items-center gap-2">
                <Share2 className="w-4 h-4" /> Social Media Kit
              </h3>

              <div className="space-y-4">
                <div className="bg-slate-800 p-4 rounded-xl relative group">
                  <p className="text-slate-300 text-sm leading-relaxed">{caption}</p>
                  <p className="text-blue-400 text-sm mt-2">{hashtags.map(t => `${t} `)}</p>

                  <button
                    onClick={() => navigator.clipboard.writeText(`${caption}\n\n${hashtags.join(" ")}`)}
                    className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-cyan-500 hover:text-black rounded-lg text-slate-400 transition-colors opacity-0 group-hover:opacity-100"
                    title="Copy to Clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* FILTER BAR (Replacing Slider) */}
          {processedImage && (
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-700 overflow-x-auto">
              <div className="flex gap-4">
                {filters.map((f) => (
                  <button
                    key={f.name}
                    onClick={() => { saveToHistory(); setSelectedFilter(f.value); }}
                    className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedFilter === f.value ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}