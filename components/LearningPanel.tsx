import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadIcon, XCircleIcon, DownloadIcon, ArrowRightIcon } from './icons';
import { UploadedFile, GeneratedImage } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface LearningPanelProps {
    // Face Creation Props
    sourceImage: UploadedFile | null;
    setSourceImage: (file: UploadedFile | null) => void;
    generatedFace: GeneratedImage | null;
    isLoadingFace: boolean;
    faceError: string | null;
    onCreateFace: () => void;

    // Style Learning Props
    styleSourceImage: UploadedFile | null;
    setStyleSourceImage: (file: UploadedFile | null) => void;
    styleDescription: string;
    isDescribingStyle: boolean;
    styleError: string | null;
    onDescribeStyle: () => void;
    onUseStylePrompt: (prompt: string) => void;
    
    // Scenery Learning Props
    scenerySourceImage: UploadedFile | null;
    setScenerySourceImage: (file: UploadedFile | null) => void;
    sceneryDescription: string;
    isDescribingScenery: boolean;
    sceneryError: string | null;
    onDescribeScenery: () => void;
    onUseSceneryPrompt: (prompt: string) => void;
}

const LearningPanel: React.FC<LearningPanelProps> = ({
    sourceImage, setSourceImage, generatedFace, isLoadingFace, faceError, onCreateFace,
    styleSourceImage, setStyleSourceImage, styleDescription, isDescribingStyle, styleError, onDescribeStyle, onUseStylePrompt,
    scenerySourceImage, setScenerySourceImage, sceneryDescription, isDescribingScenery, sceneryError, onDescribeScenery, onUseSceneryPrompt,
}) => {
  
  // State for copy success can remain local as it's transient UI state
  const [styleCopySuccess, setStyleCopySuccess] = useState(false);
  const [sceneryCopySuccess, setSceneryCopySuccess] = useState(false);

  const createAndSetFile = (acceptedFiles: File[], setter: (file: UploadedFile | null) => void) => {
      if (acceptedFiles.length > 0) {
          const file = acceptedFiles[0];
          const newFile: UploadedFile = { src: URL.createObjectURL(file), mimeType: file.type };
          setter(newFile);
      }
  };

  const onFaceDrop = useCallback((acceptedFiles: File[]) => createAndSetFile(acceptedFiles, setSourceImage), [setSourceImage]);
  const onStyleDrop = useCallback((acceptedFiles: File[]) => createAndSetFile(acceptedFiles, setStyleSourceImage), [setStyleSourceImage]);
  const onSceneryDrop = useCallback((acceptedFiles: File[]) => createAndSetFile(acceptedFiles, setScenerySourceImage), [setScenerySourceImage]);
  
  const { getRootProps: getFaceRootProps, getInputProps: getFaceInputProps, isDragActive: isFaceDragActive } = useDropzone({ onDrop: onFaceDrop, accept: { 'image/*': [] }, multiple: false });
  const { getRootProps: getStyleRootProps, getInputProps: getStyleInputProps, isDragActive: isStyleDragActive } = useDropzone({ onDrop: onStyleDrop, accept: { 'image/*': [] }, multiple: false });
  const { getRootProps: getSceneryRootProps, getInputProps: getSceneryInputProps, isDragActive: isSceneryDragActive } = useDropzone({ onDrop: onSceneryDrop, accept: { 'image/*': [] }, multiple: false });

  const handleDownload = () => {
    if (!generatedFace) return;
    const link = document.createElement('a');
    link.href = generatedFace.src;
    link.download = `anh-tham-chieu-8k-${generatedFace.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleCopy = (textToCopy: string, setSuccess: (success: boolean) => void) => {
    navigator.clipboard.writeText(textToCopy).then(() => {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
    });
  };

  return (
    <div className="flex flex-col h-full bg-brand-surface rounded-b-lg p-6 overflow-y-auto">
        <div className="grid lg:grid-cols-3 gap-x-6 h-full">
            {/* Column 1: Character Reference Creation */}
            <div className="flex flex-col space-y-6 h-full">
                 <h2 className="text-xl font-bold text-white text-center">Tạo Ảnh Tham Chiếu</h2>
                 <div className="space-y-4 flex-grow flex flex-col">
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 mb-2">1. Tải lên ảnh nhân vật</h3>
                        <div
                            {...getFaceRootProps()}
                            className={`relative w-full aspect-square border-2 border-dashed rounded-lg cursor-pointer transition-colors flex items-center justify-center ${
                                isFaceDragActive ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
                            }`}
                        >
                            <input {...getFaceInputProps()} />
                            {sourceImage ? (
                                <>
                                    <img src={sourceImage.src} alt="Source" className="w-full h-full object-contain rounded-md" />
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setSourceImage(null); }}
                                        className="absolute top-1 right-1 p-0.5 bg-gray-800/60 rounded-full text-white hover:bg-red-500/80 transition-colors"
                                        aria-label="Remove image"
                                    > <XCircleIcon className="w-5 h-5" /> </button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center">
                                    <UploadIcon className="w-8 h-8 text-gray-500 mb-2" />
                                    <p className="text-sm text-gray-500">Kéo thả hoặc nhấn</p>
                                </div>
                            )}
                        </div>
                    </div>
                     <button onClick={onCreateFace} disabled={isLoadingFace || !sourceImage} className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoadingFace ? 'Đang tạo...' : 'Tạo Ảnh Tham Chiếu'}
                     </button>
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 mb-2">2. Kết quả</h3>
                        <div className="w-full aspect-square bg-brand-dark rounded-lg flex items-center justify-center">
                            {isLoadingFace && <LoadingSpinner />}
                            {faceError && <p className="text-red-400 text-center p-4">{faceError}</p>}
                            {generatedFace && (
                                 <div className="relative w-full h-full group">
                                    <img src={generatedFace.src} alt="Generated Reference" className="w-full h-full object-contain rounded-md" />
                                     <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <button onClick={handleDownload} className="flex items-center gap-2 py-2 px-4 bg-white/20 rounded-lg text-white backdrop-blur-sm hover:bg-white/30">
                                            <DownloadIcon className="w-5 h-5" /> Tải ảnh 8K
                                        </button>
                                    </div>
                                </div>
                            )}
                            {!isLoadingFace && !faceError && !generatedFace && <p className="text-gray-500">Kết quả</p>}
                        </div>
                    </div>
                 </div>
            </div>

             {/* Column 2: Style Learning */}
            <div className="flex flex-col space-y-6 h-full border-l border-brand-border pl-6">
                <h2 className="text-xl font-bold text-white text-center">Học Dáng & Phong Cách</h2>
                <div className="space-y-4 flex-grow flex flex-col">
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 mb-2">1. Tải lên ảnh tham khảo</h3>
                        <div
                            {...getStyleRootProps()}
                            className={`relative w-full aspect-square border-2 border-dashed rounded-lg cursor-pointer transition-colors flex items-center justify-center ${
                                isStyleDragActive ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
                            }`}
                        >
                            <input {...getStyleInputProps()} />
                            {styleSourceImage ? (
                                <>
                                    <img src={styleSourceImage.src} alt="Style Source" className="w-full h-full object-contain rounded-md" />
                                     <button onClick={(e) => { e.stopPropagation(); setStyleSourceImage(null); }} className="absolute top-1 right-1 p-0.5 bg-gray-800/60 rounded-full text-white hover:bg-red-500/80 transition-colors">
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
                    <button onClick={onDescribeStyle} disabled={isDescribingStyle || !styleSourceImage} className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isDescribingStyle ? 'Đang học...' : 'Học Dáng Đứng'}
                    </button>
                    <div className="flex-grow flex flex-col">
                        <h3 className="text-sm font-medium text-gray-400 mb-2">2. Mô tả được tạo</h3>
                        <div className="relative flex-grow">
                             <textarea
                                readOnly
                                value={isDescribingStyle ? "AI đang phân tích..." : styleDescription}
                                placeholder="Mô tả về dáng đứng, phong cách sẽ hiển thị ở đây..."
                                className="w-full h-full bg-brand-dark border border-brand-border text-gray-300 rounded-lg p-2 text-sm resize-none"
                             />
                            {styleDescription && (
                                <div className="absolute bottom-2 right-2 flex items-center gap-2">
                                    <button
                                        onClick={() => onUseStylePrompt(styleDescription)}
                                        className="p-1.5 bg-blue-600 hover:bg-blue-500 rounded-md text-white transition-colors"
                                        title="Chuyển prompt qua Bảng điều khiển"
                                    >
                                        <ArrowRightIcon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleCopy(styleDescription, setStyleCopySuccess)} className="text-xs bg-gray-600 hover:bg-gray-500 text-white font-bold py-1 px-2 rounded">
                                        {styleCopySuccess ? 'Đã chép!' : 'Chép'}
                                    </button>
                                </div>
                            )}
                        </div>
                        {styleError && <p className="text-red-400 text-xs mt-1">{styleError}</p>}
                    </div>
                </div>
            </div>
            
            {/* Column 3: Scenery Learning */}
            <div className="flex flex-col space-y-6 h-full border-l border-brand-border pl-6">
                <h2 className="text-xl font-bold text-white text-center">Học Bối Cảnh</h2>
                <div className="space-y-4 flex-grow flex flex-col">
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 mb-2">1. Tải lên ảnh bối cảnh</h3>
                        <div
                            {...getSceneryRootProps()}
                            className={`relative w-full aspect-square border-2 border-dashed rounded-lg cursor-pointer transition-colors flex items-center justify-center ${
                                isSceneryDragActive ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
                            }`}
                        >
                            <input {...getSceneryInputProps()} />
                            {scenerySourceImage ? (
                                <>
                                    <img src={scenerySourceImage.src} alt="Scenery Source" className="w-full h-full object-contain rounded-md" />
                                     <button onClick={(e) => { e.stopPropagation(); setScenerySourceImage(null); }} className="absolute top-1 right-1 p-0.5 bg-gray-800/60 rounded-full text-white hover:bg-red-500/80 transition-colors">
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
                    <button onClick={onDescribeScenery} disabled={isDescribingScenery || !scenerySourceImage} className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isDescribingScenery ? 'Đang học...' : 'Học Bối Cảnh'}
                    </button>
                    <div className="flex-grow flex flex-col">
                        <h3 className="text-sm font-medium text-gray-400 mb-2">2. Mô tả được tạo</h3>
                        <div className="relative flex-grow">
                             <textarea
                                readOnly
                                value={isDescribingScenery ? "AI đang phân tích..." : sceneryDescription}
                                placeholder="Mô tả về bối cảnh, không gian sẽ hiển thị ở đây..."
                                className="w-full h-full bg-brand-dark border border-brand-border text-gray-300 rounded-lg p-2 text-sm resize-none"
                             />
                            {sceneryDescription && (
                                <div className="absolute bottom-2 right-2 flex items-center gap-2">
                                    <button
                                        onClick={() => onUseSceneryPrompt(sceneryDescription)}
                                        className="p-1.5 bg-blue-600 hover:bg-blue-500 rounded-md text-white transition-colors"
                                        title="Chuyển prompt qua Bảng điều khiển"
                                    >
                                        <ArrowRightIcon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleCopy(sceneryDescription, setSceneryCopySuccess)} className="text-xs bg-gray-600 hover:bg-gray-500 text-white font-bold py-1 px-2 rounded">
                                        {sceneryCopySuccess ? 'Đã chép!' : 'Chép'}
                                    </button>
                                </div>
                            )}
                        </div>
                        {sceneryError && <p className="text-red-400 text-xs mt-1">{sceneryError}</p>}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default LearningPanel;