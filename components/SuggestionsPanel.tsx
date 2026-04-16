'use client';

import { useState, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { Suggestion, SuggestionBatch } from '@/lib/types';
import { generateSuggestions } from '@/lib/groq';
import { v4 as uuidv4 } from 'uuid';
import { FiRefreshCw } from 'react-icons/fi';

interface SuggestionsPanelProps {
  onSuggestionClick: (suggestion: Suggestion) => void;
}

export default function SuggestionsPanel({ onSuggestionClick }: SuggestionsPanelProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  
  const suggestionBatches = useStore((state) => state.suggestionBatches);
  const transcriptChunks = useStore((state) => state.transcriptChunks);
  const settings = useStore((state) => state.settings);
  const addSuggestionBatch = useStore((state) => state.addSuggestionBatch);

  // Sort batches newest-first
  const sortedBatches = [...suggestionBatches].sort((a, b) => b.timestamp - a.timestamp);

  // Format relative time (e.g., "2 mins ago")
  const getRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  // Get color classes for suggestion type
  const getSuggestionColor = (type: string) => {
    switch (type) {
      case 'question':
        return 'border-blue-500';
      case 'talking_point':
        return 'border-purple-500';
      case 'answer':
        return 'border-green-500';
      case 'fact_check':
        return 'border-yellow-500';
      case 'clarification':
        return 'border-orange-500';
      default:
        return 'border-gray-500';
    }
  };

  const getSuggestionBadgeColor = (type: string) => {
    switch (type) {
      case 'question':
        return 'bg-blue-500/20 text-blue-400';
      case 'talking_point':
        return 'bg-purple-500/20 text-purple-400';
      case 'answer':
        return 'bg-green-500/20 text-green-400';
      case 'fact_check':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'clarification':
        return 'bg-orange-500/20 text-orange-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  // Get emoji and formatted name for suggestion type
  const getTypeDisplay = (type: string): { emoji: string; label: string } => {
    switch (type) {
      case 'question':
        return { emoji: '❓', label: 'Question' };
      case 'talking_point':
        return { emoji: '💬', label: 'Talking Point' };
      case 'answer':
        return { emoji: '✅', label: 'Answer' };
      case 'fact_check':
        return { emoji: '🔍', label: 'Fact Check' };
      case 'clarification':
        return { emoji: '💡', label: 'Clarification' };
      default:
        return { emoji: '📝', label: type };
    }
  };

  // Manual refresh - generate suggestions
  const handleRefresh = useCallback(async () => {
    if (isGenerating) return;
    
    if (!settings.groqApiKey) {
      console.error('API key not configured');
      return;
    }

    if (transcriptChunks.length === 0) {
      console.log('No transcript to generate suggestions from');
      return;
    }

    setIsGenerating(true);

    try {
      // Get recent transcript chunks based on context window
      const recentChunks = transcriptChunks.slice(-settings.suggestionContextWindow);
      const recentTranscript = recentChunks.map(chunk => chunk.text).join('\n\n');
      
      // Get recent suggestions to avoid duplicates
      const recentSuggestions = suggestionBatches
        .slice(-3)
        .flatMap(batch => batch.suggestions.map(s => s.preview));
      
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
      }
    } catch (err) {
      console.error('Manual suggestion generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  }, [
    isGenerating,
    transcriptChunks,
    suggestionBatches,
    settings,
    addSuggestionBatch,
  ]);

  // Skeleton loader component
  const SkeletonLoader = () => (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="border-l-4 border-gray-700 bg-[#232323] p-3 rounded animate-pulse"
        >
          <div className="h-4 bg-gray-700 rounded w-20 mb-3"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-700 rounded w-full"></div>
            <div className="h-3 bg-gray-700 rounded w-4/5"></div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      {/* Header with Refresh button */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-white">Live Suggestions</h2>
        <button
          onClick={handleRefresh}
          disabled={isGenerating || transcriptChunks.length === 0}
          className={`p-2 rounded transition-all ${
            isGenerating
              ? 'bg-[#232323] text-gray-600 cursor-not-allowed'
              : 'bg-[#232323] text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
          }`}
          title="Refresh suggestions"
        >
          <FiRefreshCw
            size={18}
            className={isGenerating ? 'animate-spin' : ''}
          />
        </button>
      </div>

      {/* Suggestions List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {isGenerating && sortedBatches.length === 0 ? (
          <SkeletonLoader />
        ) : sortedBatches.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-sm text-center max-w-xs">
              Start recording to get AI-powered suggestions based on the conversation
            </p>
          </div>
        ) : (
          sortedBatches.map((batch) => (
            <div key={batch.id} className="space-y-3">
              {/* Batch timestamp header */}
              <div className="text-xs text-gray-600 font-medium px-1">
                {getRelativeTime(batch.timestamp)}
              </div>

              {/* Suggestions in this batch */}
              {batch.suggestions.map((suggestion, index) => {
                const typeDisplay = getTypeDisplay(suggestion.type);
                
                return (
                  <div
                    key={suggestion.id}
                    onClick={() => onSuggestionClick(suggestion)}
                    className={`
                      border-l-4 ${getSuggestionColor(suggestion.type)}
                      bg-[#232323] p-3 rounded cursor-pointer
                      hover:bg-[#2a2a2a] hover:shadow-md
                      transition-all duration-200
                      transform hover:translate-x-1
                      animate-fade-in
                    `}
                    style={{ 
                      animationDelay: `${index * 100}ms`,
                      animationFillMode: 'both'
                    }}
                  >
                    {/* Type badge */}
                    <div className="flex items-start mb-2">
                      <span
                        className={`
                          text-xs px-2 py-1 rounded font-medium
                          ${getSuggestionBadgeColor(suggestion.type)}
                        `}
                      >
                        {typeDisplay.emoji} {typeDisplay.label}
                      </span>
                    </div>

                    {/* Preview text */}
                    <p className="text-gray-200 text-sm leading-relaxed">
                      {suggestion.preview}
                    </p>
                  </div>
                );
              })}
            </div>
          ))
        )}
        
        {/* Show skeleton at bottom while generating (if batches exist) */}
        {isGenerating && sortedBatches.length > 0 && (
          <div className="pt-2 border-t border-gray-800">
            <div className="text-xs text-gray-600 font-medium px-1 mb-3">
              Generating...
            </div>
            <SkeletonLoader />
          </div>
        )}
      </div>
    </div>
  );
}
