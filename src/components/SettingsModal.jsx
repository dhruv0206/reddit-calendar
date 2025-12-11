import React, { useState } from 'react';
import { X, Key, ExternalLink, Check, AlertCircle } from 'lucide-react';
import useStore from '../store/useStore';
import { initGemini } from '../services/geminiService';

export default function SettingsModal({ isOpen, onClose }) {
  const { geminiApiKey, setGeminiApiKey, useAI, setUseAI } = useStore();
  const [apiKey, setApiKey] = useState(geminiApiKey);
  const [testStatus, setTestStatus] = useState(null); // 'testing' | 'success' | 'error'
  const [testMessage, setTestMessage] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    setGeminiApiKey(apiKey);
    if (apiKey) {
      initGemini(apiKey);
    }
    onClose();
  };

  const testConnection = async () => {
    if (!apiKey) {
      setTestStatus('error');
      setTestMessage('Please enter an API key first');
      return;
    }

    setTestStatus('testing');
    setTestMessage('Testing connection...');

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Say "Hello" in one word.' }] }],
            generationConfig: { maxOutputTokens: 10 },
          }),
        }
      );

      if (response.ok) {
        setTestStatus('success');
        setTestMessage('Connection successful! API key is valid.');
        initGemini(apiKey);
      } else {
        const error = await response.json();
        setTestStatus('error');
        setTestMessage(error.error?.message || 'Invalid API key');
      }
    } catch (error) {
      setTestStatus('error');
      setTestMessage('Connection failed: ' + error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-lg animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Key size={20} className="text-reddit-orange" />
            Settings
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          {/* AI Toggle */}
          <div className="flex items-center justify-between p-4 bg-reddit-dark rounded-lg border border-reddit-border">
            <div>
              <h3 className="font-medium">Use AI Generation</h3>
              <p className="text-sm text-gray-400 mt-1">
                Generate content with Gemini AI (requires API key)
              </p>
            </div>
            <button
              onClick={() => setUseAI(!useAI)}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${useAI ? 'bg-reddit-orange' : 'bg-gray-600'
                }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${useAI ? 'translate-x-6' : 'translate-x-0'
                  }`}
              />
            </button>
          </div>

          {/* API Key Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Gemini API Key
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key..."
                className="input-field flex-1"
              />
              <button
                onClick={testConnection}
                disabled={testStatus === 'testing'}
                className="btn-secondary whitespace-nowrap"
              >
                {testStatus === 'testing' ? 'Testing...' : 'Test'}
              </button>
            </div>

            {/* Test Result */}
            {testStatus && (
              <div
                className={`mt-3 p-3 rounded-lg flex items-center gap-2 text-sm ${testStatus === 'success'
                    ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                    : testStatus === 'error'
                      ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                  }`}
              >
                {testStatus === 'success' ? (
                  <Check size={16} />
                ) : testStatus === 'error' ? (
                  <AlertCircle size={16} />
                ) : (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                )}
                {testMessage}
              </div>
            )}

            <p className="text-xs text-gray-500 mt-2">
              Get your free API key from{' '}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-reddit-orange hover:underline inline-flex items-center gap-1"
              >
                Google AI Studio
                <ExternalLink size={12} />
              </a>
            </p>
          </div>

          {/* Info Box */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <h4 className="font-medium text-blue-400 mb-2">How it works</h4>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• <strong>With AI:</strong> Gemini generates unique, natural-sounding content</li>
              <li>• <strong>Without AI:</strong> Uses template-based generation (still works, but less varied)</li>
              <li>• API key is stored locally in your browser</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-8">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button onClick={handleSave} className="btn-primary">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
