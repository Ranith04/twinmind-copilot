import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TranscriptChunk, SuggestionBatch, ChatMessage, AppSettings, Suggestion } from './types';
import { 
  SUGGESTION_SYSTEM_PROMPT, 
  DETAILED_ANSWER_SYSTEM_PROMPT, 
  CHAT_SYSTEM_PROMPT,
  DEFAULT_SUGGESTION_CONTEXT_WINDOW,
  DEFAULT_CHAT_CONTEXT_WINDOW
} from './prompts';

interface AppState {
  transcriptChunks: TranscriptChunk[];
  suggestionBatches: SuggestionBatch[];
  chatMessages: ChatMessage[];
  settings: AppSettings;
  isRecording: boolean;
  triggeredSuggestion: Suggestion | null; // For triggering chat from suggestion clicks
  apiError: string | null; // For displaying API errors
  
  // Actions
  addTranscriptChunk: (chunk: TranscriptChunk) => void;
  addSuggestionBatch: (batch: SuggestionBatch) => void;
  addChatMessage: (message: ChatMessage) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  setIsRecording: (isRecording: boolean) => void;
  setTriggeredSuggestion: (suggestion: Suggestion | null) => void;
  setApiError: (error: string | null) => void;
}

const defaultSettings: AppSettings = {
  groqApiKey: '',
  suggestionPrompt: SUGGESTION_SYSTEM_PROMPT,
  detailedAnswerPrompt: DETAILED_ANSWER_SYSTEM_PROMPT,
  chatPrompt: CHAT_SYSTEM_PROMPT,
  suggestionContextWindow: DEFAULT_SUGGESTION_CONTEXT_WINDOW,
  chatContextWindow: DEFAULT_CHAT_CONTEXT_WINDOW,
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      transcriptChunks: [],
      suggestionBatches: [],
      chatMessages: [],
      settings: defaultSettings,
      isRecording: false,
      triggeredSuggestion: null,
      apiError: null,

      addTranscriptChunk: (chunk) =>
        set((state) => ({
          transcriptChunks: [...state.transcriptChunks, chunk],
        })),

      addSuggestionBatch: (batch) =>
        set((state) => ({
          suggestionBatches: [...state.suggestionBatches, batch],
        })),

      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [...state.chatMessages, message],
        })),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      setIsRecording: (isRecording) =>
        set({ isRecording }),

      setTriggeredSuggestion: (suggestion) =>
        set({ triggeredSuggestion: suggestion }),

      setApiError: (error) =>
        set({ apiError: error }),
    }),
    {
      name: 'twinmind-copilot-storage',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);
