'use client';

import { useStore } from '@/lib/store';

export default function SuggestionsPanel() {
  const suggestionBatches = useStore((state) => state.suggestionBatches);
  
  // Flatten all suggestions from all batches
  const allSuggestions = suggestionBatches.flatMap((batch) => batch.suggestions);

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

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Live Suggestions</h2>
      <div className="flex-1 overflow-y-auto space-y-3">
        {allSuggestions.length === 0 ? (
          <p className="text-gray-500 text-sm">No suggestions yet. Suggestions will appear as the conversation progresses.</p>
        ) : (
          allSuggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className={`border-l-4 ${getSuggestionColor(suggestion.type)} bg-[#232323] p-3 rounded cursor-pointer hover:bg-[#2a2a2a] transition-colors`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className={`text-xs px-2 py-1 rounded ${getSuggestionBadgeColor(suggestion.type)}`}>
                  {suggestion.type.replace('_', ' ')}
                </span>
              </div>
              <p className="text-gray-300 text-sm">{suggestion.preview}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
