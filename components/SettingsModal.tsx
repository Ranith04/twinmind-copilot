'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { FiX, FiRefreshCw } from 'react-icons/fi';
import {
  SUGGESTION_SYSTEM_PROMPT,
  DETAILED_ANSWER_SYSTEM_PROMPT,
  CHAT_SYSTEM_PROMPT,
  DEFAULT_SUGGESTION_CONTEXT_WINDOW,
  DEFAULT_CHAT_CONTEXT_WINDOW,
} from '@/lib/prompts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  showApiKeyNotice?: boolean;
}

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  showApiKeyNotice = false 
}: SettingsModalProps) {
  const settings = useStore((state) => state.settings);
  const updateSettings = useStore((state) => state.updateSettings);

  const [localSettings, setLocalSettings] = useState(settings);
  const [showToast, setShowToast] = useState(false);

  // Sync localSettings when modal opens or settings change
  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
    }
  }, [isOpen, settings]);

  // Handle Escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    updateSettings(localSettings);
    
    // Show success toast
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      onClose();
    }, 1500);
  };

  const handleResetToDefaults = () => {
    setLocalSettings({
      ...localSettings,
      suggestionPrompt: SUGGESTION_SYSTEM_PROMPT,
      detailedAnswerPrompt: DETAILED_ANSWER_SYSTEM_PROMPT,
      chatPrompt: CHAT_SYSTEM_PROMPT,
      suggestionContextWindow: DEFAULT_SUGGESTION_CONTEXT_WINDOW,
      chatContextWindow: DEFAULT_CHAT_CONTEXT_WINDOW,
    });
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <>
      {/* Modal Overlay */}
      <div 
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
        onClick={handleBackdropClick}
      >
        <div className="bg-[#1a1a1a] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 sticky top-0 bg-[#1a1a1a] z-10">
            <h2 className="text-2xl font-semibold text-white">Settings</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          {/* API Key Notice */}
          {showApiKeyNotice && !localSettings.groqApiKey && (
            <div className="mx-6 mt-6 p-4 bg-blue-900/30 border border-blue-500/50 rounded-lg">
              <p className="text-blue-200 text-sm">
                <strong>Welcome to TwinMind Copilot!</strong> Paste your Groq API key below to get started.
              </p>
            </div>
          )}

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* API Key */}
            <div>
              <label className="block text-white font-medium mb-2">
                Groq API Key <span className="text-red-400">*</span>
              </label>
              <input
                type="password"
                value={localSettings.groqApiKey}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, groqApiKey: e.target.value })
                }
                placeholder="Enter your Groq API key"
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Get your API key from{' '}
                <a
                  href="https://console.groq.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  console.groq.com
                </a>
              </p>
            </div>

            {/* Context Windows */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white font-medium mb-2">
                  Suggestion Context Window
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={localSettings.suggestionContextWindow}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      suggestionContextWindow: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-gray-500 text-sm mt-1">
                  Recent transcript chunks to use for suggestions
                </p>
              </div>
              <div>
                <label className="block text-white font-medium mb-2">
                  Chat Context Window
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={localSettings.chatContextWindow}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      chatContextWindow: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-gray-500 text-sm mt-1">
                  Transcript chunks for chat context
                </p>
              </div>
            </div>

            {/* Prompts Section Header */}
            <div className="pt-4 border-t border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">AI Prompts</h3>
                <button
                  onClick={handleResetToDefaults}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-[#232323] text-gray-400 hover:text-white hover:bg-[#2a2a2a] rounded transition-colors"
                >
                  <FiRefreshCw size={14} />
                  Reset to Defaults
                </button>
              </div>
            </div>

            {/* Live Suggestion Prompt */}
            <div>
              <label className="block text-white font-medium mb-2">
                Live Suggestion Prompt
              </label>
              <textarea
                value={localSettings.suggestionPrompt}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, suggestionPrompt: e.target.value })
                }
                rows={6}
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
              <p className="text-gray-500 text-sm mt-1">
                Template for generating live suggestions during conversations
              </p>
            </div>

            {/* Detailed Answer Prompt */}
            <div>
              <label className="block text-white font-medium mb-2">
                Detailed Answer Prompt
              </label>
              <textarea
                value={localSettings.detailedAnswerPrompt}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    detailedAnswerPrompt: e.target.value,
                  })
                }
                rows={6}
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
              <p className="text-gray-500 text-sm mt-1">
                Template for generating detailed answers when suggestions are clicked
              </p>
            </div>

            {/* Chat Prompt */}
            <div>
              <label className="block text-white font-medium mb-2">
                Chat Prompt
              </label>
              <textarea
                value={localSettings.chatPrompt}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, chatPrompt: e.target.value })
                }
                rows={6}
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
              <p className="text-gray-500 text-sm mt-1">
                Template for chat assistant responses
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700 sticky bottom-0 bg-[#1a1a1a]">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!localSettings.groqApiKey.trim()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed top-4 right-4 z-[60] animate-fade-in">
          <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <svg 
              className="w-5 h-5" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
            <span className="font-semibold">Saved!</span>
          </div>
        </div>
      )}
    </>
  );
}
