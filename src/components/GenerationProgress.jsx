import React from 'react';
import { Loader2, Check, MessageSquare, FileText } from 'lucide-react';
import useStore from '../store/useStore';

export default function GenerationProgress() {
  const { isGenerating, generationProgress } = useStore();

  if (!isGenerating || !generationProgress) return null;

  const { phase, current, total, post } = generationProgress;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card p-8 w-full max-w-md text-center animate-fadeIn">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-reddit-border rounded-full" />
          <div
            className="absolute inset-0 border-4 border-reddit-orange rounded-full transition-all duration-300"
            style={{
              clipPath: `polygon(0 0, 100% 0, 100% ${(current / total) * 100}%, 0 ${
                (current / total) * 100
              }%)`,
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            {phase === 'posts' ? (
              <FileText size={32} className="text-reddit-orange animate-pulse" />
            ) : (
              <MessageSquare size={32} className="text-blue-400 animate-pulse" />
            )}
          </div>
        </div>

        <h3 className="text-xl font-semibold mb-2">
          {phase === 'posts' ? 'Generating Posts...' : 'Adding Comments...'}
        </h3>

        <p className="text-gray-400 mb-6">
          {current} of {total} {phase === 'posts' ? 'posts' : 'comment threads'} complete
        </p>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-reddit-dark rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-reddit-orange to-reddit-orangeLight transition-all duration-300 rounded-full"
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>

        {/* Current Post Preview */}
        {post && (
          <div className="text-left p-4 bg-reddit-dark rounded-lg border border-reddit-border">
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <Check size={14} className="text-green-400" />
              <span className="text-reddit-orange">{post.subreddit}</span>
            </div>
            <div className="font-medium text-sm truncate">{post.title}</div>
          </div>
        )}

        <p className="text-xs text-gray-500 mt-4">
          Using AI to generate natural-sounding content...
        </p>
      </div>
    </div>
  );
}
