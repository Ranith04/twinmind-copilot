'use client';

import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { streamChatResponse } from '@/lib/groq';
import { FiSend } from 'react-icons/fi';
import { v4 as uuidv4 } from 'uuid';

// Simple markdown to HTML converter
const markdownToHtml = (text: string): string => {
  let html = text;
  
  // Bold: **text** or __text__
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
  
  // Italic: *text* or _text_
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');
  
  // Code: `code`
  html = html.replace(/`([^`]+)`/g, '<code class="bg-gray-800 px-1 py-0.5 rounded text-sm">$1</code>');
  
  // Headers: ## Header
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-3 mb-2">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-3">$1</h1>');
  
  // Bullet lists: - item or * item
  html = html.replace(/^\- (.*$)/gim, '<li class="ml-4">• $1</li>');
  html = html.replace(/^\* (.*$)/gim, '<li class="ml-4">• $1</li>');
  
  // Line breaks
  html = html.replace(/\n/g, '<br />');
  
  return html;
};

export default function ChatPanel() {
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);
  
  // Store hooks
  const chatMessages = useStore((state) => state.chatMessages);
  const addChatMessage = useStore((state) => state.addChatMessage);
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const settings = useStore((state) => state.settings);
  const triggeredSuggestion = useStore((state) => state.triggeredSuggestion);
  const setTriggeredSuggestion = useStore((state) => state.setTriggeredSuggestion);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (lastMessageRef.current && scrollContainerRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [chatMessages.length, streamingContent]);

  // Handle triggered suggestions
  useEffect(() => {
    if (triggeredSuggestion) {
      handleSuggestionChat(triggeredSuggestion.preview, triggeredSuggestion.type);
      setTriggeredSuggestion(null); // Clear after handling
    }
  }, [triggeredSuggestion]);

  // Format transcript for context
  const getTranscriptContext = (): string => {
    const recentChunks = transcriptChunks.slice(-settings.chatContextWindow);
    if (recentChunks.length === 0) {
      return 'No transcript available yet.';
    }
    return recentChunks.map(chunk => chunk.text).join('\n\n');
  };

  // Format chat history for API
  const getChatHistory = (): string => {
    return chatMessages
      .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n\n');
  };

  // Send regular chat message
  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    
    if (!settings.groqApiKey) {
      console.error('API key not configured');
      return;
    }

    const userMessage = input.trim();
    setInput('');

    // Add user message to store
    addChatMessage({
      id: uuidv4(),
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    });

    // Start streaming assistant response
    await streamAssistantResponse([
      { role: 'user', content: userMessage }
    ], settings.chatPrompt);
  };

  // Handle suggestion-triggered chat (detailed answer)
  const handleSuggestionChat = async (suggestionText: string, suggestionType: string) => {
    if (isStreaming || !settings.groqApiKey) return;

    // Add suggestion as user message
    addChatMessage({
      id: uuidv4(),
      role: 'user',
      content: suggestionText,
      timestamp: Date.now(),
    });

    // Format detailed answer prompt with context
    const transcript = getTranscriptContext();
    const detailedPrompt = settings.detailedAnswerPrompt
      .replace('{transcript}', transcript)
      .replace('{suggestion_preview}', suggestionText)
      .replace('{suggestion_type}', suggestionType);

    // Stream detailed answer
    await streamAssistantResponse(
      [{ role: 'user', content: `Please provide a detailed answer for this: ${suggestionText}` }],
      detailedPrompt
    );
  };

  // Stream assistant response
  const streamAssistantResponse = async (
    newMessages: { role: string; content: string }[],
    systemPrompt: string
  ) => {
    setIsStreaming(true);
    setStreamingContent('');

    try {
      // Format system prompt with context
      const transcript = getTranscriptContext();
      const chatHistory = getChatHistory();
      const formattedPrompt = systemPrompt
        .replace('{transcript}', transcript)
        .replace('{chat_history}', chatHistory);

      // Build messages array (exclude the new user message since it's already in history)
      const messages = [
        ...chatMessages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        ...newMessages,
      ];

      let fullResponse = '';

      await streamChatResponse({
        messages,
        systemPrompt: formattedPrompt,
        apiKey: settings.groqApiKey,
        onChunk: (chunk) => {
          fullResponse += chunk;
          setStreamingContent(fullResponse);
        },
        onDone: () => {
          // Save final message to store
          addChatMessage({
            id: uuidv4(),
            role: 'assistant',
            content: fullResponse,
            timestamp: Date.now(),
          });
          
          setStreamingContent('');
          setIsStreaming(false);
        },
      });
    } catch (error) {
      console.error('Streaming error:', error);
      setIsStreaming(false);
      setStreamingContent('');
      
      // Add error message
      addChatMessage({
        id: uuidv4(),
        role: 'assistant',
        content: 'Sorry, I encountered an error generating a response. Please try again.',
        timestamp: Date.now(),
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Assistant</h2>
      
      {/* Messages */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
      >
        {chatMessages.length === 0 && !streamingContent ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-sm text-center max-w-xs">
              Ask anything about your conversation or click a suggestion to get a detailed answer
            </p>
          </div>
        ) : (
          <>
            {chatMessages.map((message, index) => (
              <div
                key={message.id}
                ref={index === chatMessages.length - 1 && !streamingContent ? lastMessageRef : null}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#232323] text-gray-200'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <div
                      className="prose prose-sm prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: markdownToHtml(message.content) }}
                    />
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  )}
                </div>
              </div>
            ))}
            
            {/* Streaming message */}
            {streamingContent && (
              <div
                ref={lastMessageRef}
                className="flex justify-start"
              >
                <div className="max-w-[85%] p-3 rounded-lg bg-[#232323] text-gray-200">
                  <div
                    className="prose prose-sm prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: markdownToHtml(streamingContent) }}
                  />
                  <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask anything about your conversation..."
          disabled={isStreaming}
          className="flex-1 bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          onClick={handleSend}
          disabled={isStreaming || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
}
