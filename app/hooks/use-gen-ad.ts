// hooks/use-gen-ad.ts
import { useState, useRef, useEffect } from "react";
import { removeBackground } from "@imgly/background-removal";
import { TransformState, HistoryStep } from "../lib/types";
import Moveable from "react-moveable";

export function useGenAd() {
  // --- STATE ---
  const [image, setImage] = useState<File | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  
  // AI Data
  const [headline, setHeadline] = useState("");
  const [promptText, setPromptText] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);

  // Editor State
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [transform, setTransform] = useState<TransformState>({
    translate: [0, 0],
    rotate: 0,
    scale: [1, 1],
  });
  const [history, setHistory] = useState<HistoryStep[]>([]);

  // UI State
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  
  // Refs
  const adRef = useRef<HTMLDivElement>(null);
  const productImgRef = useRef<HTMLImageElement>(null);

  // --- UNDO LOGIC ---
  const saveToHistory = () => {
    setHistory(prev => [...prev, { transform: { ...transform }, filter: selectedFilter }]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setTransform(previous.transform);
    setSelectedFilter(previous.filter);
    setHistory(prev => prev.slice(0, -1));
  };

  // --- LOADING ANIMATION CYCLE ---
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
    }, 800);
    return () => clearInterval(interval);
  }, [isProcessing]);

  // --- ACTIONS ---
  const handleFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      setProcessedImage(null);
      setBgUrl(null);
      setHeadline("");
      setPromptText("");
      setTransform({ translate: [0, 0], rotate: 0, scale: [1, 1] });
      setHistory([]);
      setSelectedFilter("none");
    }
  };

  const generatePollinationsUrl = (prompt: string) => {
    const cleanPrompt = encodeURIComponent(prompt + " cinematic lighting, 8k, product photography, minimal");
    const seed = Math.floor(Math.random() * 1000000);
    return `https://image.pollinations.ai/prompt/${cleanPrompt}?nologo=true&width=1024&height=1024&seed=${seed}`;
  };

  const handleGenerate = () => {
    if (!image) return;
    setIsProcessing(true);
    setBgUrl(null);
    setLoadingStage("Initializing...");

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
          setBgUrl(generatePollinationsUrl(data.backgroundPrompt));
        }
      } catch (error) {
        console.error(error);
        alert("Something went wrong.");
      } finally {
        setIsProcessing(false);
        setTimeout(() => setTarget(productImgRef.current), 500);
      }
    }, 300);
  };

  const handleRegenerateBg = () => {
    setBgUrl(null);
    setTimeout(() => setBgUrl(generatePollinationsUrl(promptText)), 100);
  }

  return {
    // State
    image, processedImage, bgUrl, headline, promptText, caption, hashtags,
    selectedFilter, target, transform, history, isProcessing, loadingStage,
    adRef, productImgRef,
    // Setters
    setPromptText, setSelectedFilter, setTarget, setTransform,
    // Actions
    handleFile, handleGenerate, handleUndo, saveToHistory, handleRegenerateBg
  };
}