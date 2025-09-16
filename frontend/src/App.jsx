import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

import ImageUploader from "./components/ImageUploader";
import StyleSelector from "./components/StyleSelector";
import ResultDisplay from "./components/ResultDisplay";
import LightingSelector from "./components/LightingSelector";
import ControlTypeSelector from "./components/ControlTypeSelector";

const loadingMessages = [
  "Warming up the AI models...",
  "Analyzing your image with ControlNet...",
  "Applying advanced design principles...",
  "Rendering new design (this can take a moment)...",
];

function App() {
  const [originalImageFile, setOriginalImageFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [controlType, setControlType] = useState('depth');
  const [redesignMode, setRedesignMode] = useState('structural');
  const [selectedStyle, setSelectedStyle] = useState("");
  const [selectedLighting, setSelectedLighting] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const messageIntervalRef = useRef(null);
  
  useEffect(() => {
    if (isLoading) {
      let currentIndex = 0;
      setLoadingMessage(loadingMessages[0]);
      messageIntervalRef.current = setInterval(() => {
        currentIndex = (currentIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[currentIndex]);
      }, 4000);
    }
    return () => { if (messageIntervalRef.current) clearInterval(messageIntervalRef.current); };
  }, [isLoading]);

  const handleImageSelect = (file) => {
    if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    setOriginalImageFile(file);
    if (file) setOriginalImageUrl(URL.createObjectURL(file));
    else setOriginalImageUrl("");
  };

  const handleRedesign = async () => {
    if (!originalImageFile || !selectedStyle || !selectedLighting) {
      setError("Please complete all design steps."); return;
    }
    setIsLoading(true); setError(null); setGeneratedImageUrl(null);

    const formData = new FormData();
    formData.append("file", originalImageFile);
    formData.append("style", selectedStyle);
    formData.append("lighting", selectedLighting);
    formData.append("custom_prompt", customPrompt);
    formData.append("control_type", controlType);
    formData.append("redesign_mode", redesignMode);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/redesign", formData, { responseType: 'blob' });
      if (generatedImageUrl) URL.revokeObjectURL(generatedImageUrl);
      setGeneratedImageUrl(URL.createObjectURL(response.data));
    } catch (err) {
      console.error("Error during redesign:", err);
      const errorDetail = err.response?.data?.detail || "Redesign failed. The server may be busy or an error occurred.";
      setError(errorDetail);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartOver = () => {
    if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    if (generatedImageUrl) URL.revokeObjectURL(generatedImageUrl);
    setOriginalImageFile(null); setOriginalImageUrl(''); setGeneratedImageUrl(null);
    setIsLoading(false); setError(null);
    setControlType('depth'); setRedesignMode('structural');
    setSelectedStyle(''); setSelectedLighting(''); setCustomPrompt('');
  };

  const componentVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">Generative AI Interior Design Studio</h1>
        <p className="text-gray-400 mb-8">A stable and reliable design tool powered by Stable Diffusion 1.5.</p>

        <AnimatePresence mode="wait">
          {generatedImageUrl ? (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="flex flex-col items-center gap-6">
                <ResultDisplay originalImage={originalImageUrl} generatedImage={generatedImageUrl} />
                <button onClick={handleStartOver} className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700">Start Over</button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="form" className="flex flex-col items-center gap-6">
              {!originalImageFile ? (
                <motion.div key="uploader" variants={componentVariants} initial="hidden" animate="visible">
                  <h2 className="text-xl font-semibold text-center mb-8">1. Upload a Photo</h2>
                  <ImageUploader onImageSelect={handleImageSelect} />
                </motion.div>
              ) : (
                <>
                  <ControlTypeSelector selectedType={controlType} onTypeSelect={setControlType} />
                  
                  <div className="w-full max-w-md">
                    <h2 className="text-xl font-semibold text-center mb-4">3. Select Creative Mode</h2>
                    <div className="flex justify-center p-1 bg-gray-800 rounded-lg text-sm space-x-1">
                      <button onClick={() => setRedesignMode('structural')} className={`px-4 py-2 rounded-md transition-colors w-1/2 ${redesignMode === 'structural' ? 'bg-blue-600' : 'hover:bg-gray-700'}`}>Structural</button>
                      <button onClick={() => setRedesignMode('creative')} className={`px-4 py-2 rounded-md transition-colors w-1/2 ${redesignMode === 'creative' ? 'bg-blue-600' : 'hover:bg-gray-700'}`}>Creative</button>
                    </div>
                     <p className="text-gray-400 text-xs mt-2 h-4">
                        {redesignMode === 'structural' ? "Strictly follows room layout." : "Allows for more creative changes."}
                    </p>
                  </div>
                  
                  <StyleSelector selectedStyle={selectedStyle} onStyleSelect={setSelectedStyle} />
                  <LightingSelector selectedLighting={selectedLighting} onLightingSelect={setSelectedLighting} />
                  
                  <div className="w-full max-w-md">
                    <h2 className="text-xl font-semibold text-center mb-4">6. Add Custom Details (Optional)</h2>
                    <textarea value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} placeholder="e.g., with a large fish tank, cyberpunk style..." className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg" rows="2" />
                  </div>

                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center gap-4 mt-4">
                      <div className="loader"></div>
                      <p className="text-blue-400 w-full max-w-sm">{loadingMessage}</p>
                    </div>
                  ) : (
                    <button onClick={handleRedesign} className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-full shadow-lg hover:scale-105 mt-4">
                      ✨ Redesign My Room!
                    </button>
                  )}
                  {error && !isLoading && <p className="text-red-500 mt-4 font-semibold">{error}</p>}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;