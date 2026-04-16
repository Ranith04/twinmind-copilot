import Groq from 'groq-sdk';
import { Suggestion } from './types';

// Groq API helper functions

const CHAT_MODEL = 'openai/gpt-oss-120b'; // 120B OSS model
const WHISPER_MODEL = 'whisper-large-v3';

export function createGroqClient(apiKey: string) {
  return new Groq({
    apiKey,
    dangerouslyAllowBrowser: true, // Enable browser usage
  });
}

/**
 * Transcribes audio using Groq's Whisper API
 * @param audioBlob - Audio blob from MediaRecorder
 * @param apiKey - Groq API key
 * @returns Transcribed text string
 */
export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string
): Promise<string> {
  try {
    const groq = createGroqClient(apiKey);
    
    // Convert Blob to File (required by Groq SDK)
    const audioFile = new File([audioBlob], 'audio.webm', {
      type: audioBlob.type || 'audio/webm',
    });

    const transcription = await groq.audio.transcriptions.create({
      file: audioFile,
      model: WHISPER_MODEL,
      response_format: 'json',
      temperature: 0.0,
    });

    return transcription.text || '';
  } catch (error) {
    console.error('Transcription error:', error);
    throw new Error(
      `Failed to transcribe audio: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Generates AI suggestions based on recent transcript
 * @param params - Parameters including transcript, recent suggestions, system prompt, and API key
 * @returns Array of Suggestion objects
 */
export async function generateSuggestions(params: {
  recentTranscript: string;
  recentSuggestions: string[];
  systemPrompt: string;
  apiKey: string;
}): Promise<Suggestion[]> {
  try {
    const groq = createGroqClient(params.apiKey);

    // Format recent suggestions for prompt
    const recentSuggestionsText = params.recentSuggestions.length > 0
      ? params.recentSuggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')
      : 'None yet';

    // Replace template variables in system prompt
    const systemPromptFormatted = params.systemPrompt
      .replace('{transcript}', params.recentTranscript)
      .replace('{recent_suggestions}', recentSuggestionsText)
      .replace('{suggestionContextWindow}', ''); // Already handled by caller

    const completion = await groq.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        {
          role: 'system',
          content: systemPromptFormatted,
        },
        {
          role: 'user',
          content: 'Generate 3 suggestions based on the recent transcript.',
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const responseText = completion.choices[0]?.message?.content || '';

    // Parse JSON response
    try {
      // Remove markdown code fences if present
      const jsonText = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(jsonText);
      
      // Validate response structure
      if (!parsed.suggestions || !Array.isArray(parsed.suggestions)) {
        console.error('Invalid suggestions response structure:', parsed);
        return [];
      }

      // Transform to Suggestion objects with generated IDs
      const suggestions: Suggestion[] = parsed.suggestions.map((s: any, index: number) => ({
        id: `suggestion-${Date.now()}-${index}`,
        preview: s.preview || '',
        type: s.type || 'talking_point',
        batchId: '', // Will be set by caller
      }));

      return suggestions;
    } catch (parseError) {
      console.error('Failed to parse suggestions JSON:', responseText, parseError);
      return [];
    }
  } catch (error) {
    console.error('Suggestion generation error:', error);
    return []; // Return empty array on failure
  }
}

/**
 * Streams chat response from Groq
 * @param params - Parameters including messages, system prompt, API key, and callback functions
 */
export async function streamChatResponse(params: {
  messages: { role: string; content: string }[];
  systemPrompt: string;
  apiKey: string;
  onChunk: (text: string) => void;
  onDone: () => void;
}): Promise<void> {
  try {
    const groq = createGroqClient(params.apiKey);

    // Build messages array with system prompt
    const messages: any[] = [
      {
        role: 'system',
        content: params.systemPrompt,
      },
      ...params.messages,
    ];

    const stream = await groq.chat.completions.create({
      model: CHAT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 4000,
      stream: true,
    });

    // Process stream
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        params.onChunk(delta);
      }
    }

    params.onDone();
  } catch (error) {
    console.error('Chat streaming error:', error);
    params.onChunk(
      '\n\n[Error: Failed to generate response. Please check your API key and try again.]'
    );
    params.onDone();
  }
}
