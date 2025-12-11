import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import CalendarOutput from './components/CalendarOutput';
import SettingsModal from './components/SettingsModal';
import GenerationProgress from './components/GenerationProgress';
import useStore from './store/useStore';
import { generateWeekCalendar } from './services/calendarService';
import { initGemini } from './services/geminiService';
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);
  const [toastType, setToastType] = useState('error'); // 'error' | 'success' | 'warning'
  const [showApiWarning, setShowApiWarning] = useState(false);

  const {
    company,
    personas,
    keywords,
    calendars,
    addCalendar,
    setCalendars,
    currentWeekIndex,
    setCurrentWeekIndex,
    isGenerating,
    setIsGenerating,
    setGenerationProgress,
    geminiApiKey,
    setGeminiApiKey,
    useAI,
  } = useStore();

  // Check for API key on startup - env variable or localStorage
  useEffect(() => {
    const envApiKey = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (envApiKey && !geminiApiKey) {
      // Found API key in environment, use it
      setGeminiApiKey(envApiKey);
      initGemini(envApiKey);
      showToast('API key detected from environment and configured automatically.', 'success');
    } else if (geminiApiKey) {
      // API key already in localStorage
      try {
        initGemini(geminiApiKey);
        showToast('API key loaded from saved settings.', 'success');
      } catch (e) {
        console.warn('Failed to initialize Gemini:', e);
      }
    } else {
      // No API key found anywhere
      setShowApiWarning(true);
    }
  }, []); // Run only once on mount

  const showToast = (message, type = 'error') => {
    setToastType(type);
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const handleGenerate = useCallback(async () => {
    if (!geminiApiKey) {
      showToast('API key not available. Please add your Gemini API key in Settings.', 'error');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress({ phase: 'posts', current: 0, total: company.postsPerWeek });

    try {
      // Clear existing calendars and start fresh
      setCalendars([]);

      const calendar = await generateWeekCalendar({
        company,
        personas,
        keywords,
        weekNumber: 1,
        useAI: useAI && !!geminiApiKey,
        onProgress: (progress) => {
          setGenerationProgress(progress);
        },
      });

      addCalendar(calendar);
      setCurrentWeekIndex(0);
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate calendar: ' + error.message);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(null);
    }
  }, [
    company,
    personas,
    keywords,
    useAI,
    geminiApiKey,
    setIsGenerating,
    setGenerationProgress,
    setCalendars,
    addCalendar,
    setCurrentWeekIndex,
  ]);

  const handleGenerateNextWeek = useCallback(async () => {
    if (!geminiApiKey) {
      showToast('API key not available. Please add your Gemini API key in Settings.');
      return;
    }

    setIsGenerating(true);
    const nextWeekNumber = calendars.length + 1;
    setGenerationProgress({ phase: 'posts', current: 0, total: company.postsPerWeek });

    try {
      const calendar = await generateWeekCalendar({
        company,
        personas,
        keywords,
        weekNumber: nextWeekNumber,
        useAI: useAI && !!geminiApiKey,
        onProgress: (progress) => {
          setGenerationProgress(progress);
        },
      });

      addCalendar(calendar);
      setCurrentWeekIndex(calendars.length); // Point to the new calendar
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate calendar: ' + error.message);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(null);
    }
  }, [
    company,
    personas,
    keywords,
    calendars.length,
    useAI,
    geminiApiKey,
    setIsGenerating,
    setGenerationProgress,
    addCalendar,
    setCurrentWeekIndex,
  ]);

  return (
    <div className="min-h-screen bg-reddit-dark">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <Header onOpenSettings={() => setShowSettings(true)} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Input Panel - Left Side */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-6">
              <InputPanel onGenerate={handleGenerate} isGenerating={isGenerating} />
              
              {/* API Status Indicator */}
              <div className={`mt-4 p-3 rounded-lg border flex items-center gap-2 ${
                geminiApiKey 
                  ? 'bg-green-900/20 border-green-800 text-green-400' 
                  : 'bg-yellow-900/20 border-yellow-800 text-yellow-400'
              }`}>
                {geminiApiKey ? (
                  <>
                    <CheckCircle size={16} />
                    <span className="text-sm">Gemini AI Connected</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={16} />
                    <span className="text-sm">API Key Required</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Output Panel - Right Side */}
          <div className="lg:col-span-8 xl:col-span-9">
            <CalendarOutput onGenerateNextWeek={handleGenerateNextWeek} />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-reddit-border text-center text-gray-500 text-sm">
          <p>
            Reddit Content Calendar Generator • Built for organic Reddit marketing
          </p>
          <p className="mt-1 text-xs text-gray-600">
            Powered by Gemini AI • Templates fallback when AI is unavailable
          </p>
        </footer>
      </div>

      {/* API Key Warning Banner */}
      {showApiWarning && (
        <div className="fixed top-0 left-0 right-0 bg-yellow-900/95 border-b border-yellow-700 px-4 py-3 z-50">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-yellow-100">
                API key not configured. Please add your Gemini API key in Settings to enable AI content generation.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSettings(true)}
                className="text-sm bg-yellow-700 hover:bg-yellow-600 text-white px-3 py-1 rounded"
              >
                Open Settings
              </button>
              <button
                onClick={() => setShowApiWarning(false)}
                className="text-yellow-400 hover:text-yellow-200 text-lg"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <SettingsModal isOpen={showSettings} onClose={() => {
        setShowSettings(false);
        // Hide warning if API key is now set
        if (geminiApiKey) setShowApiWarning(false);
      }} />

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-fade-in z-50 ${
          toastType === 'success' 
            ? 'bg-green-900/90 border border-green-700 text-white' 
            : toastType === 'warning'
            ? 'bg-yellow-900/90 border border-yellow-700 text-white'
            : 'bg-red-900/90 border border-red-700 text-white'
        }`}>
          {toastType === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-400" />
          ) : toastType === 'warning' ? (
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
          <span className="text-sm">{toast}</span>
        </div>
      )}
      <GenerationProgress />
    </div>
  );
}
