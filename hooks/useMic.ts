import { useState, useCallback, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { TranscriptChunk, SuggestionBatch } from '@/lib/types';
import { transcribeAudio, generateSuggestions } from '@/lib/groq';
import { v4 as uuidv4 } from 'uuid';

// Configuration
const CHUNK_INTERVAL_MS = 30000; // 30 seconds per chunk
const SUGGESTION_DEBOUNCE_MS = 2000; // Wait 2s after chunk before generating suggestions

// Custom hook for audio capture and Whisper transcription
export function useMic(chunkIntervalMs: number = CHUNK_INTERVAL_MS) {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for audio recording
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const suggestionDebounceRef = useRef<NodeJS.Timeout | null>(null);
  
  // Track if we need to generate suggestions
  const pendingSuggestionRef = useRef(false);
  const isGeneratingSuggestionsRef = useRef(false);
  
  // Store hooks
  const addTranscriptChunk = useStore((state) => state.addTranscriptChunk);
  const addSuggestionBatch = useStore((state) => state.addSuggestionBatch);
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const suggestionBatches = useStore((state) => state.suggestionBatches);
  const settings = useStore((state) => state.settings);
  const setApiError = useStore((state) => state.setApiError);

  // Get supported MIME type
  const getSupportedMimeType = (): string => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
    ];
    
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    
    return 'audio/webm'; // Fallback
  };

  // Process and transcribe audio chunk
  const processAudioChunk = useCallback(async () => {
    if (audioChunksRef.current.length === 0) {
      console.log('No audio data to process');
      return;
    }

    const mimeType = getSupportedMimeType();
    const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
    
    // Reset chunks for next recording
    audioChunksRef.current = [];

    // Check if API key is configured
    if (!settings.groqApiKey) {
      console.error('Groq API key not configured');
      setError('Please configure your Groq API key in Settings');
      return;
    }

    try {
      console.log('Transcribing audio chunk...', audioBlob.size, 'bytes');
      const transcriptText = await transcribeAudio(audioBlob, settings.groqApiKey);
      
      if (transcriptText.trim()) {
        const chunk: TranscriptChunk = {
          id: uuidv4(),
          text: transcriptText,
          timestamp: Date.now(),
        };
        
        addTranscriptChunk(chunk);
        console.log('Transcript added:', transcriptText);
        
        // Mark that we need to generate suggestions
        pendingSuggestionRef.current = true;
        
        // Debounce suggestion generation
        if (suggestionDebounceRef.current) {
          clearTimeout(suggestionDebounceRef.current);
        }
        
        suggestionDebounceRef.current = setTimeout(() => {
          triggerSuggestionGeneration();
        }, SUGGESTION_DEBOUNCE_MS);
      } else {
        console.log('Empty transcription received');
      }
    } catch (err) {
      console.error('Transcription error:', err);
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(`Transcription failed: ${errorMsg}`);
      setApiError(`Transcription error: ${errorMsg}`);
    }
  }, [addTranscriptChunk, settings.groqApiKey]);

  // Generate AI suggestions based on recent transcript
  const triggerSuggestionGeneration = useCallback(async () => {
    // Skip if already generating or no pending work
    if (isGeneratingSuggestionsRef.current || !pendingSuggestionRef.current) {
      return;
    }
    
    // Skip if no transcript chunks
    if (transcriptChunks.length === 0) {
      return;
    }
    
    // Skip if API key not configured
    if (!settings.groqApiKey) {
      return;
    }

    isGeneratingSuggestionsRef.current = true;
    pendingSuggestionRef.current = false;

    try {
      // Get recent transcript chunks based on context window
      const recentChunks = transcriptChunks.slice(-settings.suggestionContextWindow);
      const recentTranscript = recentChunks.map(chunk => chunk.text).join('\n\n');
      
      // Get recent suggestions to avoid duplicates
      const recentSuggestions = suggestionBatches
        .slice(-3) // Last 3 batches
        .flatMap(batch => batch.suggestions.map(s => s.preview));
      
      console.log('Generating suggestions from', recentChunks.length, 'chunks...');
      
      const suggestions = await generateSuggestions({
        recentTranscript,
        recentSuggestions,
        systemPrompt: settings.suggestionPrompt,
        apiKey: settings.groqApiKey,
      });
      
      if (suggestions.length > 0) {
        const batchId = uuidv4();
        
        // Set batchId for all suggestions
        const suggestionsWithBatch = suggestions.map(s => ({ ...s, batchId }));
        
        const batch: SuggestionBatch = {
          id: batchId,
          suggestions: suggestionsWithBatch,
          timestamp: Date.now(),
        };
        
        addSuggestionBatch(batch);
        console.log('Added suggestion batch with', suggestions.length, 'suggestions');
      }
    } catch (err) {
      console.error('Suggestion generation error:', err);
    } finally {
      isGeneratingSuggestionsRef.current = false;
    }
  }, [
    transcriptChunks,
    suggestionBatches,
    settings,
    addSuggestionBatch,
  ]);

  // Start a new recording chunk
  const startNewChunk = useCallback(() => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') {
      return;
    }

    // Request data from current recording
    mediaRecorderRef.current.requestData();
    
    // Process the chunk after a brief delay to ensure data is available
    setTimeout(() => {
      processAudioChunk();
    }, 100);
  }, [processAudioChunk]);

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      
      streamRef.current = stream;
      
      // Create AudioContext for better compatibility
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      
      // Get supported MIME type
      const mimeType = getSupportedMimeType();
      console.log('Using MIME type:', mimeType);
      
      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Handle data availability
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('Audio chunk received:', event.data.size, 'bytes');
        }
      };

      // Handle stop event
      mediaRecorder.onstop = async () => {
        console.log('MediaRecorder stopped');
        await processAudioChunk();
      };

      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
      
      console.log('Recording started');
      
      // Set up automatic chunking interval
      chunkIntervalRef.current = setInterval(() => {
        startNewChunk();
      }, chunkIntervalMs);
      
    } catch (err) {
      console.error('Error starting recording:', err);
      
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('Microphone access denied. Please allow microphone access in your browser settings.');
        } else if (err.name === 'NotFoundError') {
          setError('No microphone found. Please connect a microphone and try again.');
        } else {
          setError(`Failed to access microphone: ${err.message}`);
        }
      } else {
        setError('Failed to access microphone. Please check your browser permissions.');
      }
    }
  }, [chunkIntervalMs, startNewChunk, processAudioChunk]);

  // Stop recording
  const stopRecording = useCallback(() => {
    console.log('Stopping recording...');
    
    // Clear chunk interval
    if (chunkIntervalRef.current) {
      clearInterval(chunkIntervalRef.current);
      chunkIntervalRef.current = null;
    }
    
    // Clear suggestion debounce
    if (suggestionDebounceRef.current) {
      clearTimeout(suggestionDebounceRef.current);
      suggestionDebounceRef.current = null;
    }
    
    // Stop MediaRecorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    // Stop all audio tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    // Close AudioContext
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    mediaRecorderRef.current = null;
    setIsRecording(false);
    
    console.log('Recording stopped and resources cleaned up');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopRecording();
      }
    };
  }, [isRecording, stopRecording]);

  return {
    isRecording,
    error,
    startRecording,
    stopRecording,
  };
}
