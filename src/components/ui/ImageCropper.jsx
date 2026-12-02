import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, Check } from 'lucide-react';
import getCroppedImg from '../../utils/cropImage';

const ImageCropper = ({ imageSrc, onCropDone, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    try {
      const croppedImageBase64 = await getCroppedImg(imageSrc, croppedAreaPixels);
      // Base64 থেকে File অবজেক্ট তৈরি
      const res = await fetch(croppedImageBase64);
      const blob = await res.blob();
      const file = new File([blob], "cropped.jpeg", { type: "image/jpeg" });
      onCropDone(file);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      <div className="flex justify-between items-center p-4 bg-gray-900 text-white z-10">
        <h2 className="text-lg font-bold">Crop Image</h2>
        <button onClick={onCancel} className="p-2 bg-gray-800 rounded-lg"><X className="w-5 h-5" /></button>
      </div>
      
      <div className="relative flex-1">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={3 / 4} // গেম কার্ডের অনুপাত
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
        />
      </div>

      <div className="p-4 bg-gray-900 z-10 space-y-4">
        <input
          type="range"
          value={zoom}
          min={1}
          max={3}
          step={0.1}
          aria-labelledby="Zoom"
          onChange={(e) => setZoom(e.target.value)}
          className="w-full accent-purple-500"
        />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 bg-gray-700 text-white font-bold rounded-xl">Close</button>
          <button onClick={handleSave} className="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl flex items-center justify-center gap-2"><Check className="w-5 h-5"/> Save</button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;
