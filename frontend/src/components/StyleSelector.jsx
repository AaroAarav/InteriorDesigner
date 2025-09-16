import React from 'react';

const styles = ["Modern", "Scandinavian", "Industrial", "Bohemian", "Minimalist", "Coastal"];

const StyleSelector = ({ selectedStyle, onStyleSelect }) => {
  return (
    <div className="w-full max-w-md mt-8">
      <h2 className="text-xl font-semibold text-center mb-4">2. Select a Design Style</h2>
      <div className="grid grid-cols-3 gap-4">
        {styles.map((style) => (
          <button
            key={style}
            onClick={() => onStyleSelect(style)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200
              ${selectedStyle === style 
                ? 'bg-blue-600 text-white shadow-lg transform scale-105' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
          >
            {style}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StyleSelector;