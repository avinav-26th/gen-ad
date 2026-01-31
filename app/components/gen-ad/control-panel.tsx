"use client";
import { Loader2, Wand2, RefreshCw } from "lucide-react";

interface ControlPanelProps {
  image: File | null;
  isProcessing: boolean;
  headline: string;
  promptText: string;
  setPromptText: (text: string) => void;
  onGenerate: () => void;
  onRegenerateBg: () => void;
}

export function ControlPanel({ 
  image, isProcessing, headline, promptText, setPromptText, onGenerate, onRegenerateBg 
}: ControlPanelProps) {
  return (
    <>
      <button 
        onClick={onGenerate} 
        disabled={!image || isProcessing} 
        className="w-full py-4 bg-linear-to-r from-cyan-600 to-blue-600 rounded-2xl font-bold text-lg shadow-xl hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
      >
        {isProcessing ? <Loader2 className="animate-spin" /> : <Wand2 />}
        {isProcessing ? "Processing..." : "Generate Magic"}
      </button>

      {headline && (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center text-xs text-cyan-400 font-bold uppercase">
            <span>AI Controls</span>
            <button onClick={onRegenerateBg} className="flex items-center gap-1 hover:text-white">
              <RefreshCw className="w-3 h-3" /> Regenerate BG
            </button>
          </div>
          <textarea
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            className="w-full bg-slate-800 border-none rounded-xl p-3 text-sm focus:ring-1 focus:ring-cyan-500 h-20 resize-none"
          />
        </div>
      )}
    </>
  );
}