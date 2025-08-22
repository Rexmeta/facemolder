import { useState } from "react";
import Header from "@/components/Header";
import UploadPanel from "@/components/UploadPanel";
import ImageComparison from "@/components/ImageComparison";
import ActionUnitsPanel from "@/components/ActionUnitsPanel";
import type { AUValues, ExpressionPreset } from "@shared/schema";

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [auValues, setAuValues] = useState<AUValues>({
    AU1: 0, AU2: 0, AU4: 0, AU5: 0, AU6: 0, AU9: 0,
    AU12: 0, AU15: 0, AU17: 0, AU20: 0, AU25: 0, AU26: 0
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (imageUrl: string) => {
    setUploadedImage(imageUrl);
    setProcessedImage(null);
  };

  const handleAUChange = (auId: keyof AUValues, value: number) => {
    const newValues = { ...auValues, [auId]: value };
    setAuValues(newValues);
    // Trigger processing with debounce
    processImage(newValues);
  };

  const handlePresetApply = (preset: ExpressionPreset) => {
    const presetValues = { ...auValues };
    
    // Reset all values
    Object.keys(presetValues).forEach(key => {
      presetValues[key as keyof AUValues] = 0;
    });
    
    // Apply preset values
    const expressionPresets = {
      happy: { AU6: 2.5, AU12: 3.0, AU25: 0.8 },
      sad: { AU1: 1.5, AU4: 2.0, AU15: 2.5, AU17: 1.0 },
      angry: { AU4: 3.0, AU9: 2.0, AU17: 1.5, AU20: 1.8 },
      surprised: { AU1: 2.5, AU2: 2.8, AU5: 3.0, AU25: 2.0, AU26: 2.5 },
      neutral: {},
      tired: { AU4: 1.5, AU5: -2.0, AU15: 1.0 },
      lovely: { AU6: 2.0, AU12: 2.5, AU1: 1.2 },
      determined: { AU4: 2.5, AU17: 2.0, AU20: 1.5 }
    };
    
    Object.entries(expressionPresets[preset]).forEach(([au, value]) => {
      presetValues[au as keyof AUValues] = value;
    });
    
    setAuValues(presetValues);
    processImage(presetValues);
  };

  const handleReset = () => {
    const resetValues = {
      AU1: 0, AU2: 0, AU4: 0, AU5: 0, AU6: 0, AU9: 0,
      AU12: 0, AU15: 0, AU17: 0, AU20: 0, AU25: 0, AU26: 0
    };
    setAuValues(resetValues);
    processImage(resetValues);
  };

  const handleRandom = () => {
    const randomValues = { ...auValues };
    Object.keys(randomValues).forEach(key => {
      randomValues[key as keyof AUValues] = (Math.random() - 0.5) * 6; // -3 to +3
    });
    setAuValues(randomValues);
    processImage(randomValues);
  };

  const processImage = async (values: AUValues) => {
    if (!uploadedImage) return;
    
    setIsProcessing(true);
    
    try {
      const response = await fetch('/api/process-expression', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: uploadedImage,
          auValues: values,
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setProcessedImage(result.processedImageUrl);
      }
    } catch (error) {
      console.error('Error processing image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-background text-slate-100 font-sans min-h-screen">
      <Header />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <UploadPanel
            onImageUpload={handleImageUpload}
            onPresetApply={handlePresetApply}
            onReset={handleReset}
            onRandom={handleRandom}
            uploadedImage={uploadedImage}
          />
          
          <ImageComparison
            originalImage={uploadedImage}
            processedImage={processedImage}
            isProcessing={isProcessing}
          />
          
          <ActionUnitsPanel
            auValues={auValues}
            onAUChange={handleAUChange}
            isProcessing={isProcessing}
          />
        </div>
      </main>

      <footer className="bg-surface border-t border-slate-700 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-6 h-6 bg-gradient-to-br from-primary to-secondary rounded"></div>
                <span className="font-semibold text-white">MagicFace</span>
              </div>
              <p className="text-sm text-slate-400">Advanced AI-powered facial expression manipulation using cutting-edge diffusion models.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Features</h4>
              <ul className="text-sm text-slate-400 space-y-2">
                <li>• Real-time facial expression editing</li>
                <li>• 12 precise Action Unit controls</li>
                <li>• High-resolution output (1024px)</li>
                <li>• Expression presets</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Technology</h4>
              <ul className="text-sm text-slate-400 space-y-2">
                <li>• MagicFace 2025 Model</li>
                <li>• Diffusion-based AU Control</li>
                <li>• GPU-accelerated processing</li>
                <li>• React + Express</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-700 mt-8 pt-6 text-center text-sm text-slate-500">
            © 2025 MagicFace. All rights reserved. | Privacy Policy | Terms of Service
          </div>
        </div>
      </footer>
    </div>
  );
}
