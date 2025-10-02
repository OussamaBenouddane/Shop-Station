"use client";
import { useState } from "react";

export default function ImageGallery({ images, name }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  return (
    <div className="image-gallery">
      {/* Left thumbnails */}
      <div className="thumbnails-left">
        {images.slice(0, currentIndex).map((img, idx) => (
          <img
            key={idx}
            src={`http://localhost:5555/uploads/${img}`}
            alt={`Thumbnail ${idx}`}
            className="thumbnail side-thumb"
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>

      {/* Main image */}
      <div className="main-image">
        <img src={`http://localhost:5555/uploads/${images[currentIndex]}`} alt={name} />
        <div className="image-counter">
          {currentIndex + 1} / {images.length}
        </div>
      </div>

      {/* Right thumbnails */}
      <div className="thumbnails-right">
        {images.slice(currentIndex + 1).map((img, idx) => (
          <img
            key={currentIndex + 1 + idx}
            src={`http://localhost:5555/uploads/${img}`}
            alt={`Thumbnail ${currentIndex + 1 + idx}`}
            className="thumbnail side-thumb"
            onClick={() => setCurrentIndex(currentIndex + 1 + idx)}
          />
        ))}
      </div>
    </div>
  );
}
