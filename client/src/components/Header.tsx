import { Crown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-surface border-b border-slate-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
            <Sparkles className="text-white text-sm" size={16} />
          </div>
          <h1 className="text-xl font-bold text-white">MagicFace</h1>
          <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">v2025</span>
        </div>
        <Button 
          className="bg-primary hover:bg-indigo-600 px-4 py-2 rounded-lg font-medium transition-colors"
          data-testid="button-upgrade"
        >
          <Crown className="mr-2" size={16} />
          Upgrade
        </Button>
      </div>
    </header>
  );
}
