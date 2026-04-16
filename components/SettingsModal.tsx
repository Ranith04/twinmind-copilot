'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { FiX } from 'react-icons/fi';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const settings = useStore((state) => state.settings);
  const updateSettings = useStore((state) => state.updateSettings);

  const [localSettings, setLocalSettings] = useState(settings);

  if (!isOpen) return null;

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-2xl font-semibold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* API Key */}
          <div>
            <label className="block text-white font-medium mb-2">
              Groq API Key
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
                    suggestionContextWindow: parseInt(e.target.value),
                  })
                }
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Number of recent transcript chunks to use for suggestions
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
                    chatContextWindow: parseInt(e.target.value),
                  })
                }
                className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Number of transcript chunks for chat context
              </p>
            </div>
          </div>

          {/* Prompts */}
          <div>
            <label className="block text-white font-medium mb-2">
              Suggestion Prompt
            </label>
            <textarea
              value={localSettings.suggestionPrompt}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, suggestionPrompt: e.target.value })
              }
              rows={6}
              className="w-full bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          </div>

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
          </div>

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
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
