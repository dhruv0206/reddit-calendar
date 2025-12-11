import React from 'react';
import { Settings, RotateCcw } from 'lucide-react';
import useStore from '../store/useStore';

export default function Header({ onOpenSettings }) {
  const resetToDefaults = useStore((state) => state.resetToDefaults);
  const clearCalendars = useStore((state) => state.clearCalendars);

  const handleReset = () => {
    if (window.confirm('Reset all data to defaults? This will clear your calendars.')) {
      resetToDefaults();
      clearCalendars();
    }
  };

  return (
    <header className="mb-8 md:mb-12">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-reddit-orange to-reddit-orangeLight bg-clip-text text-transparent">
            Reddit Content Calendar
          </h1>
          <p className="text-gray-400 mt-2">
            AI-powered content planning for organic Reddit presence
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="btn-secondary flex items-center gap-2"
            title="Reset to defaults"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            onClick={onOpenSettings}
            className="btn-secondary flex items-center gap-2"
          >
            <Settings size={16} />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
