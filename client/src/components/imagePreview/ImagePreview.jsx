import { useState, useEffect, useCallback } from "react";
import "./imagePreview.scss";
import CloseIcon from "@mui/icons-material/Close";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";

const ImagePreview = ({ images, initialIndex, onClose}) => {
 const [currentIndex, setCurrentIndex] = useState(initialIndex);
 const [scale, setScale] = useState(1);
 const [position, setPosition] = useState({ x: 0, y: 0 });
 const [isDragging, setIsDragging] = useState(false);
 const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

 const currentImage = images[currentIndex];

 const handleKeyDown = useCallback(
 (e) => {
 if (e.key === "Escape") {
 onClose();
 } else if (e.key === "ArrowLeft") {
 setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
 setScale(1);
 setPosition({ x: 0, y: 0 });
 } else if (e.key === "ArrowRight") {
 setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
 setScale(1);
 setPosition({ x: 0, y: 0 });
 }
 },
 [images.length, onClose]
 );

 useEffect(() => {
 document.addEventListener("keydown", handleKeyDown);
 document.body.style.overflow = "hidden";
 return () => {
 document.removeEventListener("keydown", handleKeyDown);
 document.body.style.overflow = "auto";
 };
 }, [handleKeyDown]);

 const handleMouseDown = (e) => {
 if (scale > 1) {
 setIsDragging(true);
 setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y});
 }
 };

 const handleMouseMove = (e) => {
 if (isDragging) {
 setPosition({
 x: e.clientX - dragStart.x,
 y: e.clientY - dragStart.y,
 });
 }
 };

 const handleMouseUp = () => {
 setIsDragging(false);
 };

 const handleWheel = (e) => {
 e.preventDefault();
 const delta = e.deltaY > 0 ? -0.1 : 0.1;
 setScale((prev) => Math.max(1, Math.min(3, prev + delta)));
 };

 const handleZoomIn = () => {
 setScale((prev) => Math.min(3, prev + 0.5));
 };

 const handleZoomOut = () => {
 setScale((prev) => {
 const newScale = Math.max(1, prev - 0.5);
 if (newScale === 1) {
 setPosition({ x: 0, y: 0 });
 }
 return newScale;
 });
 };

 const handlePrev = () => {
 setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
 setScale(1);
 setPosition({ x: 0, y: 0 });
 };

 const handleNext = () => {
 setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
 setScale(1);
 setPosition({ x: 0, y: 0 });
 };

 return (<div className="image-preview-overlay" onClick={onClose}>
 <div className="preview-header">
 <div className="preview-controls">
 <button className="control-btn" onClick={handleZoomOut}>
 <ZoomOutIcon />
 </button>
 <span className="scale-display">{Math.round(scale * 100)}%</span>
 <button className="control-btn" onClick={handleZoomIn}>
 <ZoomInIcon />
 </button>
 </div>
 <button className="close-btn" onClick={onClose}>
 <CloseIcon />
 </button>
 </div>

 {images.length > 1 && (<>
 <button
 className="nav-btn prev-btn" onClick={(e) => {
 e.stopPropagation();
 handlePrev();
 }}
 >
 <NavigateBeforeIcon />
 </button>
 <button
 className="nav-btn next-btn" onClick={(e) => {
 e.stopPropagation();
 handleNext();
 }}
 >
 <NavigateNextIcon />
 </button>
 </>)}

 <div
 className="preview-image-container" onClick={(e) => e.stopPropagation()} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel} style={{ cursor: scale > 1 ? "move" : "default" }}
 >
 <img
 src={"/upload/" + currentImage} alt="" style={{
 transform: `scale(${scale}) translate(${position.x}px, ${position.y}px)`,
 transition: isDragging ? "none" : "transform 0.1s ease-out",
 }}
 />
 </div>

 {images.length > 1 && (<div className="preview-thumbnails">
 {images.map((image, index) => (<div
 key={index}
 className={`thumbnail ${index === currentIndex ? "active" : ""}`}
 onClick={(e) => {
 e.stopPropagation();
 setCurrentIndex(index);
 setScale(1);
 setPosition({ x: 0, y: 0 });
 }}
 >
 <img src={"/upload/" + image} alt="" />
 </div>))}
 </div>)}

 <div className="preview-info">
 {currentIndex + 1} / {images.length}
 </div>
 </div>);
};

export default ImagePreview;
