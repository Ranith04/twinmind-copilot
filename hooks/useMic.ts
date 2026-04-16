import { useState, useCallback, useRef } from 'react';
import { useStore } from '@/lib/store';
import { TranscriptChunk } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Custom hook for audio capture and Whisper transcription

export function useMic() {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  const addTranscriptChunk = useStore((state) => state.addTranscriptChunk);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // TODO: Implement Whisper transcription
        // 1. Create audio blob from audioChunksRef.current
        // 2. Send to Groq Whisper API
        // 3. Get transcription
        // 4. Create TranscriptChunk and add to store
        
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log('Audio recorded:', audioBlob);
        
        // Placeholder: Add dummy transcript
        const chunk: TranscriptChunk = {
          id: uuidv4(),
          text: '[Transcription pending - Whisper API not yet implemented]',
          timestamp: Date.now(),
        };
        addTranscriptChunk(chunk);
        
        // Clean up
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone');
    }
  }, [addTranscriptChunk]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  return {
    isRecording,
    error,
    startRecording,
    stopRecording,
  };
}
