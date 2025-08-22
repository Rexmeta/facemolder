import { useState } from "react";
import { Eye, Download, Image as ImageIcon, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageComparisonProps {
  originalImage: string | null;
  processedImage: string | null;
  isProcessing: boolean;
}

export default function ImageComparison({ originalImage, processedImage, isProcessing }: ImageComparisonProps) {
  const [viewMode, setViewMode] = useState<'split' | 'processed'>('split');

  const handleDownload = async () => {
    if (!processedImage) return;

    try {
      const response = await fetch('/api/download-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageUrl: processedImage }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `magicface_export_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  return (
    <div className="lg:col-span-5 space-y-6">
      <div className="bg-surface rounded-xl p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Preview</h3>
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setViewMode(viewMode === 'split' ? 'processed' : 'split')}
              variant="outline"
              size="sm"
              className="bg-slate-700 hover:bg-slate-600 border-slate-600"
              data-testid="button-toggle-view"
            >
              <Eye className="mr-1" size={14} />
              Toggle View
            </Button>
            {isProcessing && (
              <div className="flex items-center text-sm text-primary" data-testid="processing-indicator">
                <Loader2 className="mr-2 animate-spin" size={16} />
                Processing...
              </div>
            )}
          </div>
        </div>

        <div className={`grid ${viewMode === 'split' ? 'md:grid-cols-2' : 'grid-cols-1'} gap-4`}>
          {/* Original Image */}
          {viewMode === 'split' && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-slate-300">Original</h4>
              <div className="aspect-square bg-slate-700 rounded-lg overflow-hidden border border-slate-600">
                <div className="w-full h-full bg-slate-800 flex items-center justify-center" data-testid="original-image-container">
                  {originalImage ? (
                    <img 
                      src={originalImage} 
                      alt="Original face" 
                      className="w-full h-full object-cover"
                      data-testid="img-original"
                    />
                  ) : (
                    <div className="text-center text-slate-500">
                      <ImageIcon className="mx-auto text-2xl mb-2" size={32} />
                      <p className="text-sm">Upload an image to start</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Processed Image */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-300">AI Enhanced</h4>
            <div className="aspect-square bg-slate-700 rounded-lg overflow-hidden border border-slate-600 relative">
              <div className="w-full h-full bg-slate-800 flex items-center justify-center" data-testid="processed-image-container">
                {processedImage ? (
                  <img 
                    src={processedImage} 
                    alt="Processed face" 
                    className="w-full h-full object-cover"
                    data-testid="img-processed"
                  />
                ) : (
                  <div className="text-center text-slate-500">
                    <Sparkles className="mx-auto text-2xl mb-2" size={32} />
                    <p className="text-sm">Adjust sliders to see changes</p>
                  </div>
                )}
              </div>
              
              {/* Processing overlay */}
              {isProcessing && (
                <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center" data-testid="processing-overlay">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-primary" />
                    <p className="text-sm text-slate-300">Generating...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Download Button */}
        <div className="mt-6 pt-4 border-t border-slate-700">
          <Button
            onClick={handleDownload}
            disabled={!processedImage || isProcessing}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-violet-600 font-semibold transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            data-testid="button-download"
          >
            <Download className="mr-2" size={16} />
            Download High Resolution PNG
          </Button>
          <p className="text-xs text-slate-500 text-center mt-2">Final image will be rendered at 1024x1024px</p>
        </div>
      </div>
    </div>
  );
}
