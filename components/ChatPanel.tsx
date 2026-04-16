'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { FiSend } from 'react-icons/fi';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPanel() {
  const [input, setInput] = useState('');
  const chatMessages = useStore((state) => state.chatMessages);
  const addChatMessage = useStore((state) => state.addChatMessage);

  const handleSend = () => {
    if (!input.trim()) return;

    // Add user message
    addChatMessage({
      id: uuidv4(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    });

    // TODO: Call Groq API for assistant response
    // For now, add a placeholder response
    setTimeout(() => {
      addChatMessage({
        id: uuidv4(),
        role: 'assistant',
        content: 'Chat functionality coming soon. The Groq API integration is not yet implemented.',
        timestamp: Date.now(),
      });
    }, 500);

    setInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1a1a] rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Chat</h2>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {chatMessages.length === 0 ? (
          <p className="text-gray-500 text-sm">Ask me anything about the conversation.</p>
        ) : (
          chatMessages.map((message) => (
            <div
              key={message.id}
              className={`p-3 rounded ${
                message.role === 'user'
                  ? 'bg-blue-600 ml-8'
                  : 'bg-[#232323] mr-8'
              }`}
            >
              <p className="text-gray-200 text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask about the conversation..."
          className="flex-1 bg-[#232323] text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSend}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded transition-colors"
        >
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
}
