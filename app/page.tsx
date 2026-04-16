'use client';

import { useState, useEffect } from 'react';
import { FiSettings, FiMic, FiX } from 'react-icons/fi';
import TranscriptPanel from '@/components/TranscriptPanel';
import SuggestionsPanel from '@/components/SuggestionsPanel';
import ChatPanel from '@/components/ChatPanel';
import SettingsModal from '@/components/SettingsModal';
import ExportButton from '@/components/ExportButton';
import { Suggestion } from '@/lib/types';
import { useStore } from '@/lib/store';

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showApiKeyNotice, setShowApiKeyNotice] = useState(false);
  const setTriggeredSuggestion = useStore((state) => state.setTriggeredSuggestion);
  const settings = useStore((state) => state.settings);
  const apiError = useStore((state) => state.apiError);
  const setApiError = useStore((state) => state.setApiError);

  // Auto-open settings if API key is empty on first load
  useEffect(() => {
    if (!settings.groqApiKey) {
      setIsSettingsOpen(true);
      setShowApiKeyNotice(true);
    }
  }, []); // Only run once on mount

  // Handle suggestion click - triggers chat panel to respond with detailed answer
  const handleSuggestionClick = (suggestion: Suggestion) => {
    setTriggeredSuggestion(suggestion);
  };

  const handleSettingsClose = () => {
    setIsSettingsOpen(false);
    setShowApiKeyNotice(false);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f0f0f] overflow-hidden">
      {/* Gradient Border */}
      <div className="h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600"></div>

      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          {/* App Icon */}
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
            <FiMic size={20} className="text-white" />
          </div>
          
          {/* App Title */}
          <h1 className="text-2xl font-bold text-white">TwinMind Copilot</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Export Button */}
          <ExportButton />

          {/* Settings Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#1a1a1a] hover:bg-[#232323] text-white rounded transition-colors"
          >
            <FiSettings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </header>

      {/* API Error Banner */}
      {apiError && (
        <div className="bg-red-900/50 border-b border-red-500 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <p className="text-red-200 text-sm">
              <strong>API Error:</strong> {apiError}
            </p>
          </div>
          <button
            onClick={() => setApiError(null)}
            className="text-red-300 hover:text-white transition-colors"
            title="Dismiss"
          >
            <FiX size={18} />
          </button>
        </div>
      )}

      {/* Main Content - 3 Columns with specific widths */}
      <main 
        className="flex-1 grid gap-4 p-6 overflow-hidden"
        style={{ gridTemplateColumns: '25% 35% 40%' }}
      >
        {/* Column 1: Transcript (25%) */}
        <div className="flex flex-col h-full overflow-hidden">
          <TranscriptPanel />
        </div>

        {/* Column 2: Suggestions (35%) */}
        <div className="flex flex-col h-full overflow-hidden">
          <SuggestionsPanel onSuggestionClick={handleSuggestionClick} />
        </div>

        {/* Column 3: Chat (40%) */}
        <div className="flex flex-col h-full overflow-hidden">
          <ChatPanel />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={handleSettingsClose}
        showApiKeyNotice={showApiKeyNotice}
      />
    </div>
  );
}
