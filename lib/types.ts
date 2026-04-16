export interface TranscriptChunk {
  id: string;
  text: string;
  timestamp: number; // Unix ms
}

export interface Suggestion {
  id: string;
  preview: string;       // Short 1-liner shown on the card (should be useful on its own)
  type: 'question' | 'talking_point' | 'answer' | 'fact_check' | 'clarification';
  batchId: string;
}

export interface SuggestionBatch {
  id: string;
  suggestions: Suggestion[];
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AppSettings {
  groqApiKey: string;
  suggestionPrompt: string;
  detailedAnswerPrompt: string;
  chatPrompt: string;
  suggestionContextWindow: number;   // number of recent transcript chunks to use
  chatContextWindow: number;
}
