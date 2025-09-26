import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadIcon, XCircleIcon, DownloadIcon } from './icons';
import { UploadedFile, GeneratedImage } from '../types';
import LoadingSpinner from './LoadingSpinner';

// Reusable Uploader for this panel
const SwapImageUploader: React.FC<{
  title: string;
  image: UploadedFile | null;
  onImageChange: (file: UploadedFile | null) => void;
  isDragActive: boolean;
  getRootProps: any;
  getInputProps: any;
}> = ({ title, image, onImageChange, isDragActive, getRootProps, getInputProps }) => (
  <div className="flex-1 flex flex-col space-y-2">
    <h3 className="text-sm font-medium text-gray-400 text-center">{title}</h3>
    <div
      {...getRootProps()}
      className={`relative w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors flex items-center justify-center ${
        isDragActive ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
      }`}
    >
      <input {...getInputProps()} />
      {image ? (
        <>
          <img src={image.src} alt="Uploaded" className="w-full h-full object-contain rounded-md p-2" />
          <button
            onClick={(e) => { e.stopPropagation(); onImageChange(null); }}
            className="absolute top-1 right-1 p-0.5 bg-gray-800/60 rounded-full text-white hover:bg-red-500/80 transition-colors"
            aria-label="Remove image"
          >
            <XCircleIcon className="w-5 h-5" />
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center text-center">
          <UploadIcon className="w-8 h-8 text-gray-500 mb-2" />
          <p className="text-sm text-gray-500">Kéo thả hoặc nhấn</p>
        </div>
      )}
    </div>
  </div>
);

interface SwapPanelProps {
  sourceImage: UploadedFile | null;
  setSourceImage: (file: UploadedFile | null) => void;
  targetImage: UploadedFile | null;
  setTargetImage: (file: UploadedFile | null) => void;
  resultImage: GeneratedImage | null;
  isSwapping: boolean;
  swapError: string | null;
  onSwap: () => void;
}

const SwapPanel: React.FC<SwapPanelProps> = ({
  sourceImage, setSourceImage,
  targetImage, setTargetImage,
  resultImage, isSwapping, swapError, onSwap
}) => {

  const createAndSetFile = (acceptedFiles: File[], setter: (file: UploadedFile | null) => void) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const newFile: UploadedFile = { src: URL.createObjectURL(file), mimeType: file.type };
      setter(newFile);
    }
  };
  
  const onSourceDrop = useCallback((files: File[]) => createAndSetFile(files, setSourceImage), [setSourceImage]);
  const onTargetDrop = useCallback((files: File[]) => createAndSetFile(files, setTargetImage), [setTargetImage]);

  const { getRootProps: getSourceRootProps, getInputProps: getSourceInputProps, isDragActive: isSourceDragActive } = useDropzone({ onDrop: onSourceDrop, accept: { 'image/*': [] }, multiple: false });
  const { getRootProps: getTargetRootProps, getInputProps: getTargetInputProps, isDragActive: isTargetDragActive } = useDropzone({ onDrop: onTargetDrop, accept: { 'image/*': [] }, multiple: false });

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage.src;
    link.download = `hoan-doi-${resultImage.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-brand-surface rounded-b-lg p-6 space-y-6 overflow-y-auto">
      <h2 className="text-xl font-bold text-white">Hoán đổi Gương mặt</h2>

      <div className="flex flex-col md:flex-row gap-6">
        <SwapImageUploader
          title="Ảnh Gốc (Lấy mặt)"
          image={sourceImage}
          onImageChange={setSourceImage}
          isDragActive={isSourceDragActive}
          getRootProps={getSourceRootProps}
          getInputProps={getSourceInputProps}
        />
        <SwapImageUploader
          title="Ảnh Đích (Lấy thân & cảnh)"
          image={targetImage}
          onImageChange={setTargetImage}
          isDragActive={isTargetDragActive}
          getRootProps={getTargetRootProps}
          getInputProps={getTargetInputProps}
        />
      </div>

      <button
        onClick={onSwap}
        disabled={isSwapping || !sourceImage || !targetImage}
        className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSwapping ? 'Đang hoán đổi...' : 'Hoán đổi'}
      </button>

      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">Kết quả</h3>
        <div className="w-full aspect-video bg-brand-dark rounded-lg flex items-center justify-center">
          {isSwapping && <LoadingSpinner />}
          {swapError && <p className="text-red-400 text-center p-4">{swapError}</p>}
          {resultImage && (
            <div className="relative w-full h-full group">
              <img src={resultImage.src} alt="Swap Result" className="w-full h-full object-contain rounded-md" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={handleDownload} className="flex items-center gap-2 py-2 px-4 bg-white/20 rounded-lg text-white backdrop-blur-sm hover:bg-white/30">
                  <DownloadIcon className="w-5 h-5" /> Tải ảnh
                </button>
              </div>
            </div>
          )}
          {!isSwapping && !swapError && !resultImage && <p className="text-gray-500">Kết quả hoán đổi</p>}
        </div>
      </div>
    </div>
  );
};

export default SwapPanel;
