
import React, { useState } from 'react';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface ImageGridProps {
  images: string[];
  title: string;
  onDownloadSuccess?: () => void;
}

export const ImageGrid: React.FC<ImageGridProps> = ({ images, title, onDownloadSuccess }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const handleDownload = (imageSrc: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = `generated-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (onDownloadSuccess) onDownloadSuccess();
  };

  const handleDownloadAll = () => {
    images.forEach((imageSrc, index) => {
      setTimeout(() => {
        handleDownload(imageSrc, index);
      }, index * 200); // Stagger downloads
    });
    if (onDownloadSuccess) onDownloadSuccess();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        {images.length > 1 && (
          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
          >
            <Icon name="download" className="w-4 h-4" />
            Download All
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {images.map((imageSrc, index) => (
          <div
            key={index}
            className="group relative bg-gray-800 rounded-lg overflow-hidden shadow-lg aspect-square cursor-pointer"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <img
              src={imageSrc}
              alt={`Generated image ${index + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              onClick={() => setSelectedImage(imageSrc)}
            />
            <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 flex items-center justify-center gap-3 ${hoveredIndex === index ? 'opacity-100' : 'opacity-0'}`}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage(imageSrc);
                }}
                className="p-3 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200 hover:scale-110"
                aria-label="View full size"
              >
                <Icon name="expand" className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload(imageSrc, index);
                }}
                className="p-3 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200 hover:scale-110"
                aria-label="Download image"
              >
                <Icon name="download" className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={!!selectedImage} onClose={() => setSelectedImage(null)}>
        {selectedImage && (
          <div className="flex flex-col items-center gap-4">
            <img
              src={selectedImage}
              alt="Full size preview"
              className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain"
            />
            <button
              onClick={() => handleDownload(selectedImage, images.indexOf(selectedImage))}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 font-medium"
            >
              <Icon name="download" className="w-5 h-5" />
              Download Image
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
