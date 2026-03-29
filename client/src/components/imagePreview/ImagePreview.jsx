import { useState, useEffect } from "react";
import CloseIcon from "@mui/icons-material/Close";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import "./imagePreview.scss";

const ImagePreview = ({ images, initialIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          handlePrev();
          break;
        case "ArrowRight":
          handleNext();
          break;
        case "+":
        case "=":
          handleZoomIn();
          break;
        case "-":
          handleZoomOut();
          break;
        default:
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [onClose]);

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      resetTransform();
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetTransform();
    }
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.5, 0.5));
  };

  const resetTransform = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (scale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDoubleClick = () => {
    if (scale === 1) {
      setScale(2);
    } else {
      resetTransform();
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  return (
    <div className="image-preview-modal" onClick={onClose}>
      <div className="preview-header">
        <span className="image-counter">
          {currentIndex + 1} / {images.length}
        </span>
        <div className="zoom-controls">
          <button onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}>
            <ZoomOutIcon />
          </button>
          <span>{Math.round(scale * 100)}%</span>
          <button onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}>
            <ZoomInIcon />
          </button>
          <button onClick={(e) => { e.stopPropagation(); resetTransform(); }}>
            重置
          </button>
        </div>
        <CloseIcon className="close-icon" onClick={onClose} />
      </div>

      <div
        className="preview-content"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {images.length > 1 && currentIndex > 0 && (
          <button className="nav-btn prev" onClick={(e) => { e.stopPropagation(); handlePrev(); }}>
            <ChevronLeftIcon />
          </button>
        )}

        <div className="image-container">
          <img
            src={`/upload/${images[currentIndex]}`}
            alt=""
            style={{
              transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
              cursor: scale > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            }}
            onDoubleClick={handleDoubleClick}
            draggable={false}
          />
        </div>

        {images.length > 1 && currentIndex < images.length - 1 && (
          <button className="nav-btn next" onClick={(e) => { e.stopPropagation(); handleNext(); }}>
            <ChevronRightIcon />
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div className="preview-thumbnails" onClick={(e) => e.stopPropagation()}>
          {images.map((img, index) => (
            <div
              key={index}
              className={`thumbnail ${index === currentIndex ? "active" : ""}`}
              onClick={() => {
                setCurrentIndex(index);
                resetTransform();
              }}
            >
              <img src={`/upload/${img}`} alt="" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImagePreview;
