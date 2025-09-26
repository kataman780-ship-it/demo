import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import { DownloadIcon, ZoomInIcon } from './icons';
import { GeneratedImage } from '../types';

interface ResultDisplayProps {
  generatedImages: GeneratedImage[];
  isLoading: boolean;
  error: string | null;
  onImageSelect: (image: GeneratedImage) => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImages, isLoading, error, onImageSelect }) => {

  const handleDownloadAll = () => {
    generatedImages.forEach((image) => {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = `tao-anh-pro-${image.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
  };
  
  const handleSingleDownload = (image: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = image.src;
    link.download = `tao-anh-pro-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const renderContent = () => {
    if (isLoading) {
      return <LoadingSpinner />;
    }
    if (error) {
      return <div className="text-red-400 text-center">{error}</div>;
    }
    if (generatedImages.length > 0) {
      return (
        <div className="grid grid-cols-2 gap-4">
          {generatedImages.map((image) => (
            <div key={image.id} className="relative group aspect-square bg-gray-800 rounded-lg overflow-hidden">
                <img src={image.src} alt={`Generated result ${image.id}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100">
                    <button
                        onClick={() => handleSingleDownload(image)}
                        className="p-3 bg-white/20 rounded-full text-white backdrop-blur-sm hover:bg-white/30 transition-all duration-200"
                        aria-label="Download image"
                        title="Tải xuống ảnh này"
                    >
                        <DownloadIcon className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => onImageSelect(image)}
                        className="p-3 bg-white/20 rounded-full text-white backdrop-blur-sm hover:bg-white/30 transition-all duration-200"
                        aria-label="Enlarge image"
                        title="Phóng to ảnh"
                    >
                        <ZoomInIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="text-center text-gray-500">
        <p>Kết quả sẽ hiển thị ở đây</p>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-brand-surface rounded-lg p-6">
      <div className="flex-grow flex items-center justify-center">
        {renderContent()}
      </div>
      {generatedImages.length > 0 && !isLoading && (
        <div className="mt-6 flex-shrink-0">
          <button
            onClick={handleDownloadAll}
            className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-dark focus:ring-blue-500"
          >
            <DownloadIcon className="w-5 h-5" />
            Tải xuống tất cả
          </button>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;
