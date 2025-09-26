import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { GenerationParams, OutputQuality, UploadedFile, ShotAngle, HandGesture, LegGesture, HeadPose } from '../types';
import { UploadIcon, XCircleIcon } from './icons';
import ToggleSwitch from './ToggleSwitch';

interface ControlPanelProps {
  onGenerate: (params: GenerationParams) => void;
  isLoading: boolean;
  description: string;
  setDescription: (value: string) => void;
  sceneryDescription: string;
  setSceneryDescription: (value: string) => void;
  images: UploadedFile[];
  setImages: (files: UploadedFile[]) => void;
  referenceImage: UploadedFile[];
  setReferenceImage: (files: UploadedFile[]) => void;
  removeBackground: boolean;
  setRemoveBackground: (enabled: boolean) => void;
  outputQuality: OutputQuality;
  setOutputQuality: (quality: OutputQuality) => void;
  shotAngle: ShotAngle;
  setShotAngle: (angle: ShotAngle) => void;
  handGesture: HandGesture;
  setHandGesture: (gesture: HandGesture) => void;
  legGesture: LegGesture;
  setLegGesture: (gesture: LegGesture) => void;
  headPose: HeadPose;
  setHeadPose: (pose: HeadPose) => void;
}

const ImageUploader: React.FC<{
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  title: string;
  multiple?: boolean;
}> = ({ files, onFilesChange, title, multiple = false }) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFilesData = acceptedFiles.map(file => ({
        src: URL.createObjectURL(file),
        mimeType: file.type,
      }));

      onFilesChange(
        multiple ? [...files, ...newFilesData] : newFilesData.slice(0, 1)
      );
    },
    [files, onFilesChange, multiple]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] } });

  const removeFile = (index: number) => {
    const newFiles = [...files];
    URL.revokeObjectURL(newFiles[index].src);
    newFiles.splice(index, 1);
    onFilesChange(newFiles);
  };

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-400 mb-2">{title}</h3>
      <div
        {...getRootProps()}
        className={`w-full p-4 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
          isDragActive ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center text-center">
          <UploadIcon className="w-8 h-8 text-gray-500 mb-2" />
          <p className="text-sm text-gray-500">
            {isDragActive ? "Thả ảnh vào đây..." : "Kéo thả hoặc nhấn để chọn ảnh"}
          </p>
          <p className="text-xs text-gray-600">{multiple ? "Có thể chọn nhiều ảnh" : "Chỉ được chọn 1 ảnh"}</p>
        </div>
      </div>
      {files.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {files.map((file, index) => (
            <div key={index} className="relative aspect-square">
              <img src={file.src} alt="preview" className="w-full h-full object-cover rounded-md" />
              <button
                onClick={() => removeFile(index)}
                className="absolute top-1 right-1 p-0.5 bg-gray-800/60 rounded-full text-white hover:bg-red-500/80 transition-colors"
                aria-label="Remove image"
              >
                <XCircleIcon className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onGenerate, 
  isLoading, 
  description, 
  setDescription, 
  sceneryDescription, 
  setSceneryDescription,
  images,
  setImages,
  referenceImage,
  setReferenceImage,
  removeBackground,
  setRemoveBackground,
  outputQuality,
  setOutputQuality,
  shotAngle,
  setShotAngle,
  handGesture,
  setHandGesture,
  legGesture,
  setLegGesture,
  headPose,
  setHeadPose,
}) => {

  const handleGenerate = async () => {
    if (images.length === 0 && !description) {
        alert("Vui lòng cung cấp ít nhất một hình ảnh hoặc mô tả.");
        return;
    }
    
    const imageToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
    
    const processUploadedFile = async (uploadedFile: UploadedFile) => {
        const response = await fetch(uploadedFile.src);
        const blob = await response.blob();
        const file = new File([blob], "image", { type: uploadedFile.mimeType });
        const base64 = await imageToBase64(file);
        return { base64Image: base64, mimeType: uploadedFile.mimeType };
    }

    const generationParams: GenerationParams = {
        images: await Promise.all(images.map(processUploadedFile)),
        referenceImage: referenceImage.length > 0 ? await processUploadedFile(referenceImage[0]) : null,
        description,
        sceneryDescription,
        removeBackground,
        outputQuality,
        shotAngle,
        handGesture,
        legGesture,
        headPose,
    };
    onGenerate(generationParams);
  };
  
  return (
    <div className="flex flex-col h-full bg-brand-surface rounded-b-lg p-6 space-y-6 overflow-y-auto">
      <h2 className="text-xl font-bold text-white">Bảng điều khiển</h2>

      <ImageUploader files={images} onFilesChange={setImages} title="Ảnh gốc" multiple />
      <ImageUploader files={referenceImage} onFilesChange={setReferenceImage} title="Ảnh tham chiếu (tùy chọn)" />

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-400 mb-2">Mô tả</label>
        <textarea
          id="description"
          rows={4}
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 transition"
          placeholder="Ví dụ: Thêm một chiếc mũ cao bồi vào nhân vật..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      
      <div>
        <label htmlFor="scenery-description" className="block text-sm font-medium text-gray-400 mb-2">Bối cảnh</label>
        <textarea
          id="scenery-description"
          rows={3}
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 transition"
          placeholder="Ví dụ: Một khu rừng huyền bí lúc chạng vạng..."
          value={sceneryDescription}
          onChange={(e) => setSceneryDescription(e.target.value)}
        />
      </div>

      <ToggleSwitch label="Tách nền" enabled={removeBackground} onChange={setRemoveBackground} />

      <div>
        <label htmlFor="quality" className="block text-sm font-medium text-gray-400 mb-2">Chất lượng đầu ra</label>
        <select
          id="quality"
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 transition"
          value={outputQuality}
          onChange={(e) => setOutputQuality(e.target.value as OutputQuality)}
        >
          <option value={OutputQuality.Standard}>Tiêu chuẩn</option>
          <option value={OutputQuality.TwoK}>2K</option>
          <option value={OutputQuality.FourK}>4K</option>
        </select>
      </div>

      <div>
        <label htmlFor="shot-angle" className="block text-sm font-medium text-gray-400 mb-2">Góc chụp</label>
        <select
          id="shot-angle"
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 transition"
          value={shotAngle}
          onChange={(e) => setShotAngle(e.target.value as ShotAngle)}
        >
          <option value={ShotAngle.Default}>Mặc định</option>
          <option value={ShotAngle.EyeLevel}>Góc ngang tầm mắt</option>
          <option value={ShotAngle.LowAngle}>Góc thấp</option>
          <option value={ShotAngle.HighAngle}>Góc cao</option>
          <option value={ShotAngle.BirdsEyeView}>Góc nhìn từ trên xuống</option>
          <option value={ShotAngle.WormsEyeView}>Góc nhìn từ dưới lên</option>
          <option value={ShotAngle.DutchAngle}>Góc nghiêng</option>
          <option value={ShotAngle.OverTheShoulder}>Góc qua vai</option>
          <option value={ShotAngle.CloseUp}>Cận cảnh</option>
          <option value={ShotAngle.FullShot}>Toàn thân</option>
        </select>
      </div>
      
      <div>
        <label htmlFor="hand-gesture" className="block text-sm font-medium text-gray-400 mb-2">Cử chỉ tay</label>
        <select
          id="hand-gesture"
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 transition"
          value={handGesture}
          onChange={(e) => setHandGesture(e.target.value as HandGesture)}
        >
          <option value={HandGesture.Default}>Mặc định</option>
          <option value={HandGesture.Waving}>Vẫy tay</option>
          <option value={HandGesture.Pointing}>Chỉ tay</option>
          <option value={HandGesture.ThumbsUp}>Giơ ngón cái</option>
          <option value={HandGesture.PeaceSign}>Dấu hiệu hòa bình</option>
          <option value={HandGesture.Fist}>Nắm đấm</option>
          <option value={HandGesture.OpenPalm}>Lòng bàn tay mở</option>
          <option value={HandGesture.HandsInPockets}>Tay trong túi</option>
        </select>
      </div>

      <div>
        <label htmlFor="leg-gesture" className="block text-sm font-medium text-gray-400 mb-2">Tư thế chân</label>
        <select
          id="leg-gesture"
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 transition"
          value={legGesture}
          onChange={(e) => setLegGesture(e.target.value as LegGesture)}
        >
          <option value={LegGesture.Default}>Mặc định</option>
          <option value={LegGesture.Standing}>Đứng</option>
          <option value={LegGesture.Walking}>Đi bộ</option>
          <option value={LegGesture.Running}>Chạy</option>
          <option value={LegGesture.Sitting}>Ngồi</option>
          <option value={LegGesture.Kneeling}>Quỳ</option>
          <option value={LegGesture.LegsCrossed}>Vắt chéo chân</option>
        </select>
      </div>

      <div>
        <label htmlFor="head-pose" className="block text-sm font-medium text-gray-400 mb-2">Tư thế đầu</label>
        <select
          id="head-pose"
          className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 transition"
          value={headPose}
          onChange={(e) => setHeadPose(e.target.value as HeadPose)}
        >
          <option value={HeadPose.Default}>Mặc định</option>
          <option value={HeadPose.LookingForward}>Nhìn thẳng</option>
          <option value={HeadPose.LookingAway}>Nhìn đi chỗ khác</option>
          <option value={HeadPose.Tilted}>Nghiêng đầu</option>
          <option value={HeadPose.LookingUp}>Nhìn lên</option>
          <option value={HeadPose.LookingDown}>Nhìn xuống</option>
        </select>
      </div>
      
      <button
        onClick={handleGenerate}
        disabled={isLoading || (images.length === 0 && !description)}
        className="w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-dark focus:ring-blue-500"
      >
        {isLoading ? 'Đang xử lý...' : 'Tạo ảnh'}
      </button>
    </div>
  );
};

export default ControlPanel;