import React, { useState } from 'react';
import ControlPanel from './components/ControlPanel';
import ResultDisplay from './components/ResultDisplay';
import LearningPanel from './components/LearningPanel';
import SwapPanel from './components/SwapPanel';
import { GeneratedImage, GenerationParams, UploadedFile, OutputQuality, ShotAngle, HandGesture, LegGesture, HeadPose } from './types';
import { generateImage, createFaceImage, describeImage, swapFaces } from './services/geminiService';
import { XCircleIcon } from './components/icons';

type Tab = 'control' | 'learning' | 'swap';

// Helper function to convert file to base64, needed for API calls
const fileToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});


const TabButton: React.FC<{ tabId: Tab; activeTab: Tab; onClick: (tabId: Tab) => void; children: React.ReactNode }> = ({ tabId, activeTab, onClick, children }) => {
    const isActive = tabId === activeTab;
    return (
        <button
            onClick={() => onClick(tabId)}
            className={`py-2 px-4 text-sm font-medium transition-colors focus:outline-none ${
                isActive
                    ? 'border-b-2 border-blue-500 text-white'
                    : 'border-b-2 border-transparent text-gray-400 hover:text-white hover:border-gray-500'
            }`}
        >
            {children}
        </button>
    );
};

const App: React.FC = () => {
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('control');
    
    // === STATE FOR ControlPanel ===
    const [description, setDescription] = useState('');
    const [sceneryDescription, setSceneryDescription] = useState('');
    const [images, setImages] = useState<UploadedFile[]>([]);
    const [referenceImage, setReferenceImage] = useState<UploadedFile[]>([]);
    const [removeBackground, setRemoveBackground] = useState(false);
    const [outputQuality, setOutputQuality] = useState<OutputQuality>(OutputQuality.Standard);
    const [shotAngle, setShotAngle] = useState<ShotAngle>(ShotAngle.Default);
    const [handGesture, setHandGesture] = useState<HandGesture>(HandGesture.Default);
    const [legGesture, setLegGesture] = useState<LegGesture>(LegGesture.Default);
    const [headPose, setHeadPose] = useState<HeadPose>(HeadPose.Default);

    // === STATE FOR LearningPanel ===
    const [sourceImage, setSourceImage] = useState<UploadedFile | null>(null);
    const [generatedFace, setGeneratedFace] = useState<GeneratedImage | null>(null);
    const [isLoadingFace, setIsLoadingFace] = useState(false);
    const [faceError, setFaceError] = useState<string | null>(null);
    
    const [styleSourceImage, setStyleSourceImage] = useState<UploadedFile | null>(null);
    const [styleDescription, setStyleDescription] = useState<string>('');
    const [isDescribingStyle, setIsDescribingStyle] = useState(false);
    const [styleError, setStyleError] = useState<string | null>(null);

    const [scenerySourceImage, setScenerySourceImage] = useState<UploadedFile | null>(null);
    const [learnedSceneryDesc, setLearnedSceneryDesc] = useState<string>('');
    const [isDescribingScenery, setIsDescribingScenery] = useState(false);
    const [sceneryError, setSceneryError] = useState<string | null>(null);

    // === STATE FOR SwapPanel ===
    const [swapSourceImage, setSwapSourceImage] = useState<UploadedFile | null>(null);
    const [swapTargetImage, setSwapTargetImage] = useState<UploadedFile | null>(null);
    const [swapResultImage, setSwapResultImage] = useState<GeneratedImage | null>(null);
    const [isSwapping, setIsSwapping] = useState(false);
    const [swapError, setSwapError] = useState<string | null>(null);


    const handleGenerate = async (params: GenerationParams) => {
        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);
        try {
            const images = await generateImage(params);
            setGeneratedImages(images);
        } catch (e) {
            if (e instanceof Error) {
                setError(e.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    // === HANDLERS FOR PROMPT TRANSFER ===
    const handleUseStylePrompt = (prompt: string) => {
        setDescription(current => current ? `${current}\n\n${prompt}`.trim() : prompt);
        setActiveTab('control');
    };

    const handleUseSceneryPrompt = (prompt: string) => {
        setSceneryDescription(prompt);
        setActiveTab('control');
    };

    // === HANDLERS FOR LearningPanel ===
    const handleSetSourceImage = (file: UploadedFile | null) => {
        if (sourceImage) URL.revokeObjectURL(sourceImage.src);
        setSourceImage(file);
        if (file) {
            setGeneratedFace(null);
            setFaceError(null);
        }
    };
    
    const handleSetStyleSourceImage = (file: UploadedFile | null) => {
        if (styleSourceImage) URL.revokeObjectURL(styleSourceImage.src);
        setStyleSourceImage(file);
        if (file) {
            setStyleDescription('');
            setStyleError(null);
        }
    };

    const handleSetScenerySourceImage = (file: UploadedFile | null) => {
        if (scenerySourceImage) URL.revokeObjectURL(scenerySourceImage.src);
        setScenerySourceImage(file);
        if (file) {
            setLearnedSceneryDesc('');
            setSceneryError(null);
        }
    };

    const handleCreateFace = async () => {
        if (!sourceImage) {
          setFaceError("Vui lòng tải lên một ảnh để tạo face chuẩn.");
          return;
        }
        setIsLoadingFace(true);
        setFaceError(null);
        setGeneratedFace(null);
        try {
            const response = await fetch(sourceImage.src);
            const blob = await response.blob();
            const file = new File([blob], "image", { type: sourceImage.mimeType });
            const base64 = await fileToBase64(file);
            const result = await createFaceImage({ base64Image: base64, mimeType: sourceImage.mimeType });
            setGeneratedFace(result);
        } catch(e) {
            setFaceError(e instanceof Error ? e.message : 'An unexpected error occurred.');
        } finally {
            setIsLoadingFace(false);
        }
    };

    const handleDescribeStyle = async () => {
        if (!styleSourceImage) {
          setStyleError("Vui lòng tải lên một ảnh để học dáng đứng.");
          return;
        }
        setIsDescribingStyle(true);
        setStyleError(null);
        setStyleDescription('');
        try {
            const response = await fetch(styleSourceImage.src);
            const blob = await response.blob();
            const file = new File([blob], "image", { type: styleSourceImage.mimeType });
            const base64 = await fileToBase64(file);
            const description = await describeImage({ base64Image: base64, mimeType: styleSourceImage.mimeType }, 'characterStyle');
            setStyleDescription(description);
        } catch(e) {
            setStyleError(e instanceof Error ? e.message : 'An unexpected error occurred.');
        } finally {
            setIsDescribingStyle(false);
        }
    };

    const handleDescribeScenery = async () => {
        if (!scenerySourceImage) {
          setSceneryError("Vui lòng tải lên một ảnh để học bối cảnh.");
          return;
        }
        setIsDescribingScenery(true);
        setSceneryError(null);
        setLearnedSceneryDesc('');
        try {
            const response = await fetch(scenerySourceImage.src);
            const blob = await response.blob();
            const file = new File([blob], "image", { type: scenerySourceImage.mimeType });
            const base64 = await fileToBase64(file);
            const description = await describeImage({ base64Image: base64, mimeType: scenerySourceImage.mimeType }, 'scenery');
            setLearnedSceneryDesc(description);
        } catch(e) {
            setSceneryError(e instanceof Error ? e.message : 'An unexpected error occurred.');
        } finally {
            setIsDescribingScenery(false);
        }
    };

    // === HANDLERS FOR SwapPanel ===
    const handleSetSwapSourceImage = (file: UploadedFile | null) => {
        if (swapSourceImage) URL.revokeObjectURL(swapSourceImage.src);
        setSwapSourceImage(file);
    };

    const handleSetSwapTargetImage = (file: UploadedFile | null) => {
        if (swapTargetImage) URL.revokeObjectURL(swapTargetImage.src);
        setSwapTargetImage(file);
    };
    
    const handleSwap = async () => {
        if (!swapSourceImage || !swapTargetImage) {
            setSwapError("Vui lòng tải lên cả hai ảnh.");
            return;
        }
        setIsSwapping(true);
        setSwapError(null);
        setSwapResultImage(null);
        try {
            const processFile = async (uploadedFile: UploadedFile) => {
                const response = await fetch(uploadedFile.src);
                const blob = await response.blob();
                const file = new File([blob], "image", { type: uploadedFile.mimeType });
                const base64 = await fileToBase64(file);
                return { base64Image: base64, mimeType: uploadedFile.mimeType };
            };
            
            const source = await processFile(swapSourceImage);
            const target = await processFile(swapTargetImage);

            const result = await swapFaces(source, target);
            setSwapResultImage(result);

        } catch(e) {
            setSwapError(e instanceof Error ? e.message : 'An unexpected error occurred.');
        } finally {
            setIsSwapping(false);
        }
    };

    const handleImageSelect = (image: GeneratedImage) => {
        setSelectedImage(image);
    };

    const handleCloseModal = () => {
        setSelectedImage(null);
    };

    return (
        <div className="bg-brand-dark min-h-screen text-white font-sans">
            <header className="py-4 px-8 border-b border-gray-700">
                <h1 className="text-2xl font-bold text-center">TẠO ẢNH PRO</h1>
            </header>
            <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 h-[calc(100vh-73px)]">
                <div className="lg:col-span-3 h-full flex flex-col">
                    <div className="flex-shrink-0 border-b border-brand-border">
                        <TabButton tabId="control" activeTab={activeTab} onClick={setActiveTab}>Bảng điều khiển</TabButton>
                        <TabButton tabId="learning" activeTab={activeTab} onClick={setActiveTab}>Học ảnh</TabButton>
                        <TabButton tabId="swap" activeTab={activeTab} onClick={setActiveTab}>Hoán đổi</TabButton>
                    </div>
                    <div className="flex-grow min-h-0">
                        {activeTab === 'control' && (
                            <ControlPanel 
                                onGenerate={handleGenerate} 
                                isLoading={isLoading} 
                                description={description}
                                setDescription={setDescription}
                                sceneryDescription={sceneryDescription}
                                setSceneryDescription={setSceneryDescription}
                                images={images}
                                setImages={setImages}
                                referenceImage={referenceImage}
                                setReferenceImage={setReferenceImage}
                                removeBackground={removeBackground}
                                setRemoveBackground={setRemoveBackground}
                                outputQuality={outputQuality}
                                setOutputQuality={setOutputQuality}
                                shotAngle={shotAngle}
                                setShotAngle={setShotAngle}
                                handGesture={handGesture}
                                setHandGesture={setHandGesture}
                                legGesture={legGesture}
                                setLegGesture={setLegGesture}
                                headPose={headPose}
                                setHeadPose={setHeadPose}
                            />
                        )}
                        {activeTab === 'learning' && (
                            <LearningPanel 
                                // Face Creation Props
                                sourceImage={sourceImage}
                                setSourceImage={handleSetSourceImage}
                                generatedFace={generatedFace}
                                isLoadingFace={isLoadingFace}
                                faceError={faceError}
                                onCreateFace={handleCreateFace}

                                // Style Learning Props
                                styleSourceImage={styleSourceImage}
                                setStyleSourceImage={handleSetStyleSourceImage}
                                styleDescription={styleDescription}
                                isDescribingStyle={isDescribingStyle}
                                styleError={styleError}
                                onDescribeStyle={handleDescribeStyle}
                                onUseStylePrompt={handleUseStylePrompt}
                                
                                // Scenery Learning Props
                                scenerySourceImage={scenerySourceImage}
                                setScenerySourceImage={handleSetScenerySourceImage}
                                sceneryDescription={learnedSceneryDesc}
                                isDescribingScenery={isDescribingScenery}
                                sceneryError={sceneryError}
                                onDescribeScenery={handleDescribeScenery}
                                onUseSceneryPrompt={handleUseSceneryPrompt}
                            />
                        )}
                        {activeTab === 'swap' && (
                            <SwapPanel
                                sourceImage={swapSourceImage}
                                setSourceImage={handleSetSwapSourceImage}
                                targetImage={swapTargetImage}
                                setTargetImage={handleSetSwapTargetImage}
                                resultImage={swapResultImage}
                                isSwapping={isSwapping}
                                swapError={swapError}
                                onSwap={handleSwap}
                            />
                        )}
                    </div>
                </div>

                <div className="lg:col-span-9 h-full">
                    <ResultDisplay
                        generatedImages={generatedImages}
                        isLoading={isLoading}
                        error={error}
                        onImageSelect={handleImageSelect}
                    />
                </div>
            </main>

            {selectedImage && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={handleCloseModal}>
                    <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                        <img src={selectedImage.src} alt="Enlarged result" className="object-contain w-full h-full" />
                        <button
                            onClick={handleCloseModal}
                            className="absolute -top-4 -right-4 p-1 bg-gray-800 rounded-full text-white hover:bg-red-600 transition-colors"
                            aria-label="Close enlarged image view"
                        >
                            <XCircleIcon className="w-8 h-8" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;