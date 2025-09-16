import React, { useRef, useState, useEffect } from 'react';
import { ReactSketchCanvas } from 'react-sketch-canvas';

// Utility to convert base64 data URL to a File object (remains the same)
const dataURLtoFile = (dataurl, filename) => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

const InpaintingCanvas = ({ originalImageUrl, onMaskReady, onDraw }) => {
  const canvasRef = useRef(null);
  const [brushRadius, setBrushRadius] = useState(25);

  // --- NEW: Export a default transparent mask when the component first loads ---
  useEffect(() => {
    // A short timeout ensures the canvas is fully ready before we export
    const timer = setTimeout(() => {
      exportMask();
    }, 100);
    return () => clearTimeout(timer);
  }, []); // Empty dependency array means this runs only once on mount

  const exportMask = async () => {
    if (!canvasRef.current) return;
    const maskDataUrl = await canvasRef.current.exportImage('png');
    const maskFile = dataURLtoFile(maskDataUrl, 'mask.png');
    onMaskReady(maskFile); // Update the mask file in the parent
  };
  
  const handleUpdate = () => {
  onDraw();        // tells parent user actually drew
  exportMask();    // updates mask
};

  
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-4">
      <div className="relative w-full rounded-lg overflow-hidden border-2 border-dashed border-gray-600 shadow-lg">
        <ReactSketchCanvas
          ref={canvasRef}
          style={{ width: '100%', height: 'auto', aspectRatio: '1/1' }}
          backgroundImage={originalImageUrl}
          strokeWidth={brushRadius}
          strokeColor="rgba(239, 68, 68, 0.7)"
          onStroke={handleUpdate} // This now calls our combined handler
        />
      </div>
      <div className="flex items-center gap-4 p-2 bg-gray-800 rounded-lg">
        <label className="text-sm">Brush Size:</label>
        <input
          type="range"
          min="10"
          max="60"
          value={brushRadius}
          onChange={(e) => setBrushRadius(Number(e.target.value))}
          className="w-32 cursor-pointer"
        />
        <button onClick={() => canvasRef.current?.undo()} className="px-3 py-1 bg-gray-600 hover:bg-gray-500 rounded transition-colors">Undo</button>
        <button onClick={() => {
            canvasRef.current?.clearCanvas();
            // After clearing, we need to re-export the now-empty mask
            setTimeout(exportMask, 50);
        }} className="px-3 py-1 bg-red-700 hover:bg-red-600 rounded transition-colors">Clear</button>
      </div>
    </div>
  );
};

export default InpaintingCanvas;