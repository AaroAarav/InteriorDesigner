import React from 'react';
const lightingOptions = ["Natural Light", "Studio Lighting", "Warm & Cozy", "No Windows"];
const LightingSelector = ({ selectedLighting, onLightingSelect }) => (
  <div className="w-full max-w-md">
    <h2 className="text-xl font-semibold text-center mb-4">5. Select a Lighting Style</h2>
    <div className="grid grid-cols-2 gap-4">
      {lightingOptions.map(option => (
        <button key={option} onClick={() => onLightingSelect(option)} className={`px-4 py-3 rounded-lg font-medium transition-all ${selectedLighting === option ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-gray-700 hover:bg-gray-600'}`}>{option}</button>
      ))}
    </div>
  </div>
);
export default LightingSelector;