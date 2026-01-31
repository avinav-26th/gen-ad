"use client";
import { Undo2 } from "lucide-react";
import html2canvas from "html2canvas";
import { RefObject } from "react";

interface ToolbarProps {
  historyCount: number;
  bgUrl: string | null;
  adRef: RefObject<HTMLDivElement>;
  setTarget: (el: HTMLElement | null) => void;
  onUndo: () => void;
}

export function Toolbar({ historyCount, bgUrl, adRef, setTarget, onUndo }: ToolbarProps) {
  
  const handleDownload = async () => {
    if (!adRef.current) return;
    setTarget(null); // Hide controls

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
      }
    }, 100);
  };

  return (
    <div className="flex justify-between items-center bg-slate-900/80 p-2 rounded-xl border border-slate-700 backdrop-blur">
      <div className="flex items-center gap-2">
        <button onClick={onUndo} disabled={historyCount === 0} className="p-2 hover:bg-slate-700 rounded-lg disabled:opacity-30 transition-colors" title="Undo">
          <Undo2 className="w-5 h-5 text-slate-300" />
        </button>
        <div className="w-px h-6 bg-slate-700 mx-1" />
        <span className="text-xs text-slate-500 font-mono">
          {historyCount > 0 ? `${historyCount} changes` : "No changes"}
        </span>
      </div>

      {bgUrl && <button onClick={handleDownload} className="bg-cyan-500 text-black px-4 py-1.5 rounded-lg font-bold text-sm hover:bg-cyan-400">Download</button>}
    </div>
  );
}