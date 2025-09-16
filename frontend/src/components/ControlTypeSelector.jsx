import React from 'react';

const options = {
  depth: { name: "Keep Depth", description: "Preserves 3D structure and layout. Best for overall room shape." },
  canny: { name: "Keep Edges", description: "Preserves sharp lines and object outlines. Good for details." },
};

const ControlTypeSelector = ({ selectedType, onTypeSelect }) => {
  return (
    <div className="w-full max-w-md">
      <h2 className="text-xl font-semibold text-center mb-4">2. Select Preservation Mode</h2>
      <div className="flex justify-center p-1 bg-gray-800 rounded-lg text-sm space-x-1">
        {Object.entries(options).map(([key, { name }]) => (
          <button
            key={key}
            onClick={() => onTypeSelect(key)}
            className={`px-4 py-2 rounded-md transition-colors w-1/2 ${
              selectedType === key ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="text-gray-400 text-xs mt-2 h-4">
        {options[selectedType]?.description || ''}
      </p>
    </div>
  );
};

export default ControlTypeSelector;