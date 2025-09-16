import React from 'react';
// THE FIX IS HERE: Changed from { ReactBeforeSliderComponent } to ReactBeforeSliderComponent
import ReactBeforeSliderComponent from 'react-before-after-slider-component';
import 'react-before-after-slider-component/dist/build.css';

const ResultDisplay = ({ originalImage, generatedImage }) => {
  // The component expects objects with an `imageUrl` property.
  const FIRST_IMAGE = { imageUrl: originalImage };
  const SECOND_IMAGE = { imageUrl: generatedImage };

  if (!originalImage || !generatedImage) {
    return null; // Don't render anything if images aren't ready
  }

  return (
    <div className="w-full max-w-2xl aspect-[4/3] mx-auto rounded-lg overflow-hidden shadow-2xl">

      <ReactBeforeSliderComponent
        firstImage={FIRST_IMAGE}
        secondImage={SECOND_IMAGE}
        delimiterColor="rgb(59 130 246)"
        withResizeFeel={true}
      />
    </div>
  );
};

export default ResultDisplay;