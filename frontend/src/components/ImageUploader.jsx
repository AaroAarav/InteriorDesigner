import React, { useState } from 'react';
import imageCompression from 'browser-image-compression'; // <-- IMPORT the library

const ImageUploader = ({ onImageSelect }) => {
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageChange = async (e) => { // <-- Make function async
    const file = e.target.files[0];
    if (!file) return;

    console.log(`Original file size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);

    // --- NEW: Image Compression Logic ---
    const options = {
      maxSizeMB: 1,          // Max file size
      maxWidthOrHeight: 1024, // Max dimensions
      useWebWorker: true,    // Use web worker for better performance
    };

    try {
      const compressedFile = await imageCompression(file, options);
      console.log(`Compressed file size: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`);

      // Use FileReader to create a preview of the compressed image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        onImageSelect(compressedFile); // <-- Pass the COMPRESSED file up
      };
      reader.readAsDataURL(compressedFile);

    } catch (error) {
      console.error("Image compression error:", error);
      alert("Failed to compress image. Please try another file.");
      // Fallback to original file if compression fails
      onImageSelect(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    onImageSelect(null);
    document.getElementById('dropzone-file').value = '';
  };

  return (
    <div className="w-full max-w-md">
      {imagePreview ? (
        <div className="text-center">
          <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-80 object-contain rounded-lg shadow-lg" />
          <button
            onClick={handleRemoveImage}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Remove Image
          </button>
        </div>
      ) : (
        <label htmlFor="dropzone-file" className="file-input-label">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <svg className="file-input-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
            </svg>
            <p className="file-input-text"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="file-input-hint">Large images will be resized to 1024px</p>
          </div>
          <input id="dropzone-file" type="file" className="hidden" accept="image/png, image/jpeg, image/jpg" onChange={handleImageChange} />
        </label>
      )}
    </div>
  );
};

export default ImageUploader;