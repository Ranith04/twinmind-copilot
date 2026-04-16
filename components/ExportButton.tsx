'use client';

import { useStore } from '@/lib/store';
import { FiDownload } from 'react-icons/fi';

export default function ExportButton() {
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const suggestionBatches = useStore((state) => state.suggestionBatches);
  const chatMessages = useStore((state) => state.chatMessages);

  const hasData = transcriptChunks.length > 0;

  // Format date as YYYY-MM-DD
  const getDateString = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleExport = () => {
    if (!hasData) return;

    // Structure the export data according to requirements
    const exportData = {
      exportedAt: new Date().toISOString(),
      transcript: transcriptChunks.map(chunk => ({
        id: chunk.id,
        text: chunk.text,
        timestamp: chunk.timestamp,
      })),
      suggestionBatches: suggestionBatches.map(batch => ({
        id: batch.id,
        timestamp: batch.timestamp,
        suggestions: batch.suggestions.map(suggestion => ({
          id: suggestion.id,
          type: suggestion.type,
          preview: suggestion.preview,
        })),
      })),
      chat: chatMessages.map(message => ({
        id: message.id,
        role: message.role,
        content: message.content,
        timestamp: message.timestamp,
      })),
    };

    // Create blob and trigger download
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `twinmind-session-${getDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      disabled={!hasData}
      className={`flex items-center gap-2 px-4 py-2 rounded transition-colors ${
        hasData
          ? 'bg-[#1a1a1a] hover:bg-[#232323] text-white'
          : 'bg-[#1a1a1a] text-gray-600 cursor-not-allowed opacity-50'
      }`}
      title={hasData ? 'Export session data' : 'No data to export yet'}
    >
      <FiDownload size={18} />
      <span>Export Session</span>
    </button>
  );
}
