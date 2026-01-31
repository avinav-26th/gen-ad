"use client";
import { RefObject } from "react";
import Moveable from "react-moveable";
import { TransformState } from "../../lib/types";

interface CanvasStageProps {
  adRef: RefObject<HTMLDivElement>;
  productImgRef: RefObject<HTMLImageElement>;
  bgUrl: string | null;
  processedImage: string | null;
  headline: string;
  selectedFilter: string;
  transform: TransformState;
  target: HTMLElement | null;
  setTarget: (target: HTMLElement | null) => void;
  setTransform: React.Dispatch<React.SetStateAction<TransformState>>;
  saveToHistory: () => void;
}

export function CanvasStage({
  adRef, productImgRef, bgUrl, processedImage, headline,
  selectedFilter, transform, target, setTarget, setTransform, saveToHistory
}: CanvasStageProps) {
  
  return (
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
            onClick={(e) => {
                e.stopPropagation();
                setTarget(productImgRef.current)
            }}
          />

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
            onDragStart={saveToHistory}
            onDrag={e => {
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
              const scale = e.scale as [number, number];
              setTransform(prev => ({ ...prev, scale }));
              e.target.style.transform = `translate(${e.drag.beforeTranslate[0]}px, ${e.drag.beforeTranslate[1]}px) rotate(${transform.rotate}deg) scale(${scale[0]}, ${scale[1]})`;
            }}
          />
        </>
      )}

      {headline && bgUrl && (
        <div className="absolute bottom-0 inset-x-0 p-8 pt-32 bg-linear-to-t from-black/90 to-transparent pointer-events-none">
          <h2 className="text-white text-3xl font-bold text-center font-serif drop-shadow-lg">{headline}</h2>
        </div>
      )}
    </div>
  );
}