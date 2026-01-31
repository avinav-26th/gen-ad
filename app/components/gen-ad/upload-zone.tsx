"use client";
import { Upload, X } from "lucide-react";

interface UploadZoneProps {
  image: File | null;
  isProcessing: boolean;
  loadingStage: string;
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export function UploadZone({ image, isProcessing, loadingStage, onFileSelect, onClear }: UploadZoneProps) {
  return (
    <div className="relative h-64 rounded-3xl border-2 border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center overflow-hidden">
      {image ? (
        <div className="relative w-full h-full p-4">
          <img src={URL.createObjectURL(image)} className="w-full h-full object-contain opacity-50" alt="Preview" />

          {/* SCANNER ANIMATION */}
          {isProcessing && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px]">
              <div className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.8)] scanner-line" />
              <p className="mt-8 text-cyan-400 font-mono text-sm tracking-widest animate-pulse bg-black/50 px-3 py-1 rounded-full">
                {loadingStage}
              </p>
            </div>
          )}

          {!isProcessing && (
            <button onClick={onClear} className="absolute top-2 right-2 bg-black/50 p-2 rounded-full hover:bg-red-500 transition-colors z-30">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <label className="flex flex-col items-center cursor-pointer p-8 w-full h-full justify-center">
          <Upload className="w-10 h-10 text-cyan-400 mb-4" />
          <span className="font-bold text-slate-300">Upload Product</span>
          <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])} />
        </label>
      )}
    </div>
  );
}