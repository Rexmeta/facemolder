import { Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { AUValues } from "@shared/schema";

interface ActionUnitsPanelProps {
  auValues: AUValues;
  onAUChange: (auId: keyof AUValues, value: number) => void;
  isProcessing: boolean;
}

const actionUnits = [
  { id: 'AU1', name: 'Inner Brow Raise' },
  { id: 'AU2', name: 'Outer Brow Raise' },
  { id: 'AU4', name: 'Brow Lower' },
  { id: 'AU5', name: 'Upper Lid Raise' },
  { id: 'AU6', name: 'Cheek Raise' },
  { id: 'AU9', name: 'Nose Wrinkle' },
  { id: 'AU12', name: 'Lip Corner Pull' },
  { id: 'AU15', name: 'Lip Corner Depress' },
  { id: 'AU17', name: 'Chin Raise' },
  { id: 'AU20', name: 'Lip Stretch' },
  { id: 'AU25', name: 'Lips Part' },
  { id: 'AU26', name: 'Jaw Drop' },
] as const;

export default function ActionUnitsPanel({ auValues, onAUChange, isProcessing }: ActionUnitsPanelProps) {
  const handleReset = (auId: keyof AUValues) => {
    onAUChange(auId, 0);
  };

  return (
    <div className="lg:col-span-3 space-y-6">
      {/* Action Units Controls */}
      <div className="bg-surface rounded-xl p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Action Units</h3>
          <div className="text-xs text-slate-500">Range: -3 to +3</div>
        </div>

        <div className="space-y-4">
          {actionUnits.map((au) => {
            const auId = au.id as keyof AUValues;
            const value = auValues[auId];
            
            return (
              <div key={au.id} className="au-control" data-testid={`control-${au.id}`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="text-sm font-medium text-slate-200">{au.id}</label>
                    <div className="text-xs text-slate-500">{au.name}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-mono bg-slate-700 px-2 py-1 rounded" data-testid={`value-${au.id}`}>
                      {value.toFixed(1)}
                    </span>
                    <Button
                      onClick={() => handleReset(auId)}
                      variant="ghost"
                      size="sm"
                      className="p-1 h-auto text-slate-500 hover:text-slate-300"
                      data-testid={`button-reset-${au.id}`}
                    >
                      <Undo size={12} />
                    </Button>
                  </div>
                </div>
                
                <Slider
                  value={[value]}
                  onValueChange={(values) => onAUChange(auId, values[0])}
                  min={-3}
                  max={3}
                  step={0.1}
                  className="w-full"
                  data-testid={`slider-${au.id}`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Processing Stats */}
      <div className="bg-surface rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Status</h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Model Status</span>
            <span className="text-green-400 flex items-center" data-testid="status-model">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span>Ready
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">GPU Memory</span>
            <span className="text-slate-300" data-testid="status-gpu">4.2GB / 8GB</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Processing Time</span>
            <span className="text-slate-300" data-testid="status-time">~2.3s</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Queue Position</span>
            <span className="text-primary" data-testid="status-queue">1st</span>
          </div>
        </div>
      </div>
    </div>
  );
}
