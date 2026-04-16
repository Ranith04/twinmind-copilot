'use client';

import { useStore } from '@/lib/store';

export default function TranscriptPanel() {
  const transcriptChunks = useStore((state) => state.transcriptChunks);

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Transcript</h2>
      <div className="flex-1 overflow-y-auto space-y-2">
        {transcriptChunks.length === 0 ? (
          <p className="text-gray-500 text-sm">No transcript yet. Start recording to see live transcription.</p>
        ) : (
          transcriptChunks.map((chunk) => (
            <div key={chunk.id} className="text-gray-300 text-sm">
              <span className="text-gray-500 text-xs mr-2">
                {new Date(chunk.timestamp).toLocaleTimeString()}
              </span>
              {chunk.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
