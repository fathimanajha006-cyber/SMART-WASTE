import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';

export default function ImageUploader({ onImageSelect, preview, onClear }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onImageSelect(file, url);
    }
  };

  if (preview) {
    return (
      <div className="relative rounded-2xl overflow-hidden shadow-inner bg-slate-100 group">
        <img 
          src={preview} 
          alt="Preview" 
          className="w-full h-64 object-cover"
        />
        <button
          onClick={onClear}
          className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all shadow-lg"
          aria-label="Remove image"
        >
          <X size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Hidden file inputs */}
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
      />
      <input 
        type="file" 
        accept="image/*" 
        capture="environment"
        className="hidden" 
        ref={cameraInputRef} 
        onChange={handleFileChange} 
      />

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => cameraInputRef.current.click()}
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 transition-all font-medium h-32"
        >
          <Camera size={32} className="text-emerald-500" />
          <span>Take Photo</span>
        </button>

        <button 
          onClick={() => fileInputRef.current.click()}
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 hover:bg-teal-50 text-teal-700 transition-all font-medium h-32"
        >
          <ImageIcon size={32} className="text-teal-500" />
          <span>Upload Image</span>
        </button>
      </div>
    </div>
  );
}
