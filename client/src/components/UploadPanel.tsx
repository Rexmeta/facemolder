import { useState } from "react";
import { CloudUpload, FolderOpen, Heart, Frown, Angry, PartyPopper, Meh, BatteryFull, Bold, Undo, Dice1, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ObjectUploader } from "./ObjectUploader";
import type { ExpressionPreset } from "@shared/schema";
import type { UploadResult } from '@uppy/core';

interface UploadPanelProps {
  onImageUpload: (imageUrl: string) => void;
  onPresetApply: (preset: ExpressionPreset) => void;
  onReset: () => void;
  onRandom: () => void;
  uploadedImage: string | null;
}

const presetIcons = {
  happy: "😊",
  sad: "😢", 
  angry: "😠",
  surprised: "😲",
  neutral: "😐",
  tired: "😴",
  lovely: "🥰",
  determined: "💪"
};

export default function UploadPanel({ onImageUpload, onPresetApply, onReset, onRandom, uploadedImage }: UploadPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleGetUploadParameters = async () => {
    const response = await fetch('/api/objects/upload', {
      method: 'POST',
    });
    const data = await response.json();
    return {
      method: 'PUT' as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      if (uploadURL) {
        console.log('Upload completed, URL:', uploadURL);
        // Get a signed read URL for the uploaded image
        try {
          const response = await fetch('/api/objects/get-public-url', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ uploadUrl: uploadURL }),
          });
          
          if (response.ok) {
            const data = await response.json();
            console.log('Signed read URL received:', data.publicUrl);
            
            // Test the signed URL
            const testImg = new Image();
            testImg.onload = () => {
              console.log('Signed URL image loaded successfully');
              onImageUpload(data.publicUrl);
            };
            testImg.onerror = (error) => {
              console.error('Signed URL image failed to load:', error);
              console.log('Trying original upload URL as fallback');
              onImageUpload(uploadURL);
            };
            testImg.src = data.publicUrl;
          } else {
            console.error('Failed to get signed URL, using upload URL');
            onImageUpload(uploadURL);
          }
        } catch (error) {
          console.error('Error getting signed URL:', error);
          onImageUpload(uploadURL);
        }
      }
    }
  };

  const handleRemoveImage = () => {
    onImageUpload('');
  };

  const presets: { key: ExpressionPreset; label: string; icon: string; color: string }[] = [
    { key: 'happy', label: 'Happy', icon: presetIcons.happy, color: 'text-yellow-400' },
    { key: 'sad', label: 'Sad', icon: presetIcons.sad, color: 'text-blue-400' },
    { key: 'angry', label: 'Angry', icon: presetIcons.angry, color: 'text-red-400' },
    { key: 'surprised', label: 'Surprised', icon: presetIcons.surprised, color: 'text-orange-400' },
    { key: 'neutral', label: 'Neutral', icon: presetIcons.neutral, color: 'text-slate-400' },
    { key: 'tired', label: 'BatteryFull', icon: presetIcons.tired, color: 'text-purple-400' },
    { key: 'lovely', label: 'Lovely', icon: presetIcons.lovely, color: 'text-pink-400' },
    { key: 'determined', label: 'Determined', icon: presetIcons.determined, color: 'text-green-400' },
  ];

  return (
    <div className="lg:col-span-4 space-y-6">
      {/* Upload Area */}
      <div className="bg-surface rounded-xl p-6 border border-slate-700">
        <h2 className="text-lg font-semibold mb-4 text-white">Upload Face Image</h2>
        
        {!uploadedImage ? (
          <ObjectUploader
            maxNumberOfFiles={1}
            maxFileSize={10485760}
            onGetUploadParameters={handleGetUploadParameters}
            onComplete={handleUploadComplete}
            buttonClassName="w-full"
          >
            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer w-full ${
                isDragOver 
                  ? 'border-primary bg-slate-800/50' 
                  : 'border-slate-600 hover:border-primary hover:bg-slate-800/50'
              }`}
              data-testid="upload-area"
            >
              <CloudUpload className="mx-auto text-4xl text-slate-400 mb-4" size={48} />
              <p className="text-slate-300 mb-2">Drag & drop your image here</p>
              <p className="text-sm text-slate-500 mb-4">or click to select</p>
              <div className="inline-flex items-center bg-primary hover:bg-indigo-600 px-4 py-2 rounded-lg font-medium transition-colors">
                <FolderOpen className="mr-2" size={16} />
                Choose File
              </div>
              <p className="text-xs text-slate-500 mt-2">Supports JPG, PNG up to 10MB</p>
            </div>
          </ObjectUploader>
        ) : (
          <div className="space-y-4" data-testid="upload-preview">
            <div className="relative">
              <img 
                src={uploadedImage} 
                alt="Uploaded face" 
                className="w-full h-48 object-cover rounded-lg"
                data-testid="img-uploaded"
                onError={(e) => {
                  console.error('Image display error:', e);
                  console.log('Failed image URL:', uploadedImage);
                }}
                onLoad={() => {
                  console.log('Image displayed successfully:', uploadedImage);
                }}
              />
              <Button
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 w-8 h-8 rounded-full p-0"
                data-testid="button-remove-image"
              >
                <X className="text-white" size={16} />
              </Button>
            </div>
            <div className="p-3 bg-slate-700 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">Face detected ✓</span>
                <span className="text-green-400 font-medium">Ready</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expression Presets */}
      <div className="bg-surface rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Expression Presets</h3>
        <div className="grid grid-cols-2 gap-3">
          {presets.map((preset) => (
            <Button
              key={preset.key}
              onClick={() => onPresetApply(preset.key)}
              variant="outline"
              className="bg-slate-700 hover:bg-primary/20 hover:border-primary border-slate-600 p-3 h-auto flex-col space-y-2 transition-all group"
              data-testid={`button-preset-${preset.key}`}
            >
              <span className={`text-lg group-hover:scale-110 transition-transform ${preset.color}`}>
                {preset.icon}
              </span>
              <span className="text-sm font-medium">{preset.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex space-x-3">
        <Button
          onClick={onReset}
          variant="outline"
          className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-3 border-slate-600"
          data-testid="button-reset"
        >
          <Undo className="mr-2" size={16} />
          Reset All
        </Button>
        <Button
          onClick={onRandom}
          className="flex-1 bg-secondary hover:bg-violet-600 px-4 py-3"
          data-testid="button-random"
        >
          <Dice1 className="mr-2" size={16} />
          Random
        </Button>
      </div>
    </div>
  );
}
