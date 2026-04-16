'use client';

import { useStore } from '@/lib/store';
import { FiDownload } from 'react-icons/fi';

export default function ExportButton() {
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const suggestionBatches = useStore((state) => state.suggestionBatches);
  const chatMessages = useStore((state) => state.chatMessages);

  const handleExport = () => {
    const exportData = {
      transcript: transcriptChunks,
      suggestions: suggestionBatches,
      chat: chatMessages,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `twinmind-session-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 bg-[#1a1a1a] hover:bg-[#232323] text-white rounded transition-colors"
      title="Export session data"
    >
      <FiDownload size={18} />
      <span>Export</span>
    </button>
  );
}
