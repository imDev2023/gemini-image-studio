
import React, { useRef, useState } from 'react';
import { ImageFile } from '../types';
import { Icon } from './Icon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  image: ImageFile | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, image }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };
  
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        onImageUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div 
        className={`relative w-full aspect-square rounded-lg border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center text-center p-4 cursor-pointer
            ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/50'}
        `}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />
      {image ? (
        <>
            <img src={image.base64} alt={image.name} className="max-h-full max-w-full object-contain rounded-md" />
            <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center rounded-lg">
                <Icon name="upload" className="w-8 h-8 text-white mb-2" />
                <p className="font-semibold text-white">Change Image</p>
                <p className="text-sm text-gray-300 truncate max-w-xs px-2">{image.name}</p>
            </div>
        </>
      ) : (
        <div className="text-gray-500">
            <Icon name="upload" className="w-12 h-12 mx-auto" />
            <p className="mt-2 font-semibold text-gray-300">Click or drag & drop to upload</p>
            <p className="text-sm">PNG, JPG, WEBP, etc.</p>
        </div>
      )}
    </div>
  );
};
