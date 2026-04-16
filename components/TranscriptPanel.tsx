'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { useMic } from '@/hooks/useMic';
import { FiMic, FiMicOff } from 'react-icons/fi';

export default function TranscriptPanel() {
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const { isRecording, error, startRecording, stopRecording } = useMic();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastChunkRef = useRef<HTMLDivElement>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingStartRef = useRef<number | null>(null);

  // Auto-scroll to the latest chunk when new one is added
  useEffect(() => {
    if (lastChunkRef.current && scrollContainerRef.current) {
      lastChunkRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'end' 
      });
    }
  }, [transcriptChunks.length]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      recordingStartRef.current = Date.now();
      const interval = setInterval(() => {
        if (recordingStartRef.current) {
          const elapsed = Math.floor((Date.now() - recordingStartRef.current) / 1000);
          setRecordingTime(elapsed);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      recordingStartRef.current = null;
      setRecordingTime(0);
    }
  }, [isRecording]);

  // Format time as M:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Transcript</h2>
      
      {/* Microphone Button */}
      <button
        onClick={toggleRecording}
        className={`relative w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all mb-4 flex items-center justify-center gap-3 ${
          isRecording
            ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/50'
            : 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/50'
        }`}
      >
        {isRecording ? (
          <>
            {/* Pulsing red dot */}
            <div className="relative flex items-center justify-center">
              <div className="absolute w-3 h-3 bg-red-300 rounded-full animate-ping"></div>
              <div className="relative w-3 h-3 bg-white rounded-full"></div>
            </div>
            <FiMicOff size={24} />
            <span>Stop Recording</span>
          </>
        ) : (
          <>
            <FiMic size={24} />
            <span>Start Recording</span>
          </>
        )}
      </button>

      {/* Recording Timer */}
      {isRecording && (
        <div className="mb-4 text-center">
          <p className="text-red-400 text-sm font-mono">
            Recording: {formatTime(recordingTime)}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-3 py-2 rounded mb-4 text-sm">
          <span className="font-semibold">Error:</span> {error}
        </div>
      )}

      {/* Transcript List */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
      >
        {transcriptChunks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-sm text-center">
              {isRecording ? (
                <>
                  <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                  Waiting for speech...
                </>
              ) : (
                'Click "Start Recording" to begin transcription'
              )}
            </p>
          </div>
        ) : (
          transcriptChunks.map((chunk, index) => (
            <div
              key={chunk.id}
              ref={index === transcriptChunks.length - 1 ? lastChunkRef : null}
              className="bg-[#232323] p-3 rounded border border-gray-800 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-gray-500 text-xs font-mono">
                  {new Date(chunk.timestamp).toLocaleTimeString()}
                </span>
                {index === transcriptChunks.length - 1 && isRecording && (
                  <span className="text-green-500 text-xs font-semibold">● LATEST</span>
                )}
              </div>
              <p className="text-gray-200 text-sm leading-relaxed">{chunk.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

