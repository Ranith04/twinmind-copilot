'use client';

import { useState } from 'react';
import { FiSettings, FiMic, FiMicOff } from 'react-icons/fi';
import TranscriptPanel from '@/components/TranscriptPanel';
import SuggestionsPanel from '@/components/SuggestionsPanel';
import ChatPanel from '@/components/ChatPanel';
import SettingsModal from '@/components/SettingsModal';
import ExportButton from '@/components/ExportButton';
import { useMic } from '@/hooks/useMic';

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isRecording, error, startRecording, stopRecording } = useMic();

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f0f0f]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <h1 className="text-2xl font-bold text-white">TwinMind Copilot</h1>
        
        <div className="flex items-center gap-4">
          {/* Recording Button */}
          <button
            onClick={toggleRecording}
            className={`flex items-center gap-2 px-4 py-2 rounded transition-colors ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isRecording ? (
              <>
                <FiMicOff size={18} />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <FiMic size={18} />
                <span>Start Recording</span>
              </>
            )}
          </button>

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

      {/* Error Display */}
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-2 mx-6 mt-4 rounded">
          {error}
        </div>
      )}

      {/* Main Content - 3 Columns */}
      <main className="flex-1 grid grid-cols-3 gap-4 p-6 overflow-hidden">
        {/* Column 1: Transcript */}
        <div className="flex flex-col h-full">
          <TranscriptPanel />
        </div>

        {/* Column 2: Suggestions */}
        <div className="flex flex-col h-full">
          <SuggestionsPanel />
        </div>

        {/* Column 3: Chat */}
        <div className="flex flex-col h-full">
          <ChatPanel />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
