"use client";
import { useState } from "react";
import "./img_container.css";

export default function ImagesContainer({ images }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevImage = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="item-images-container">
      <div
        className="slider"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((img, idx) => (
          <img
            key={idx}
            src={`http://localhost:5555/uploads/${img}`}
            className="item-image"
            alt={`Slide ${idx}`}
          />
        ))}
      </div>
      {images.length > 1 ? (
        <>
          <button className="nav-button prev" onClick={prevImage}>
            ◀
          </button>
          <button className="nav-button next" onClick={nextImage}>
            ▶
          </button>
        </>
      ) : (
        <></>
      )}
    </div>
  );
}
