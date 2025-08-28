import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { sendMessage, clearChat, cancelRequest } from '../features/chat';

const providers = [
  { label: 'Default', value: '', icon: '🤖', color: 'from-blue-500 to-purple-600' },
  { label: 'Ollama', value: 'ollama', icon: '🦙', color: 'from-green-500 to-teal-600' },
  { label: 'OpenRouter', value: 'openrouter', icon: '🌐', color: 'from-orange-500 to-red-600' },
  { label: 'Gemini', value: 'gemini', icon: '💎', color: 'from-purple-500 to-pink-600' },
];

export default function ChatBox() {
  const [input, setInput] = useState('');
  const [provider, setProvider] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const dispatch = useDispatch();
  const { history, loading, error } = useSelector((state) => state.chat);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const selectedProvider =
    providers.find((p) => p.value === provider) || providers[0];

  // Scroll to bottom on new messages/loading
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, loading]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    setIsTyping(true);
    dispatch(sendMessage({ message: input, provider }));
    setInput('');
    // small typing dot effect
    setTimeout(() => setIsTyping(false), 800);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    dispatch(clearChat());
    inputRef.current?.focus();
  };

  // Basic detection to format multi-line / code-like messages
  const isCodeMessage = (text = '') => {
    if (!text) return false;
    if (text.includes('\n')) return true;
    const patterns = [/```/, /\bcurl\b/, /^\$ /m, /\bnpm\b/, /\bmvn\b/, /\bgradle\b/];
    return patterns.some((re) => re.test(text));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 h-screen flex flex-col bg-gradient-to-br from-gray-50 to-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div className="flex items-center space-x-3">
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-r ${selectedProvider.color} flex items-center justify-center text-white font-bold text-xl shadow-lg`}
          >
            <span className="text-2xl">{selectedProvider.icon}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">AI Chat</h1>
            <p className="text-sm text-gray-500">
              Powered by {selectedProvider.label}
            </p>
          </div>
        </div>

        {/* Provider Selector */}
        <div className="relative">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="appearance-none bg-white border-2 border-gray-200 rounded-lg px-4 py-2 pr-8 focus:outline-none focus:border-blue-500 transition-all duration-200 cursor-pointer hover:border-gray-300"
          >
            {providers.map((p) => (
              <option key={p.value} value={p.value}>
                {p.icon} {p.label}
              </option>
            ))}
          </select>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            ⚡
          </span>
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ minHeight: '400px' }}>
          {history.length === 0 && !loading && (
            <div className="flex items-center justify-center h-full text-gray-500 animate-pulse">
              <div className="text-center">
                <div className="text-6xl mb-4">🤖</div>
                <p className="text-lg">Start a conversation!</p>
                <p className="text-sm">Ask me anything...</p>
              </div>
            </div>
          )}

          {history.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div
                className={`flex items-start space-x-3 max-w-[80%] ${
                  msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                      : `bg-gradient-to-r ${selectedProvider.color} text-white`
                  }`}
                >
                  <span className="text-sm">
                    {msg.role === 'user' ? '👤' : selectedProvider.icon}
                  </span>
                </div>

                {/* Bubble */}
                <div
                  className={`px-4 py-3 rounded-2xl shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                      : 'bg-gray-100 text-gray-800 border border-gray-200'
                  }`}
                >
                  {isCodeMessage(msg.message) ? (
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed">
                      <code>{msg.message}</code>
                    </pre>
                  ) : (
                    <p className="leading-relaxed">{msg.message}</p>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading */}
          {loading && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex items-start space-x-3 max-w-[80%]">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-r ${selectedProvider.color} flex items-center justify-center`}
                >
                  <span className="text-sm">{selectedProvider.icon}</span>
                </div>
                <div className="bg-gray-100 px-4 py-3 rounded-2xl border border-gray-200">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex justify-center animate-shake">
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl max-w-md">
                <p className="font-medium">⚠️ {String(error)}</p>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown} // ← onKeyDown works reliably
                placeholder="Type your message..."
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-white shadow-sm"
              />
              {isTyping && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
            >
              📤
            </button>

            <button
              type="button"
              onClick={handleClearChat}
              className="px-4 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-red-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 active:translate-y-0"
              title="Clear Chat"
            >
              🗑️
            </button>

            {

            <button
              type="button"
              onClick={() => dispatch(cancelRequest())}
              disabled={!loading}
              className="px-4 py-3 bg-yellow-200 text-yellow-700 rounded-xl hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Cancel Request"
            >
              ⏹️
            </button>
            }
          </div>

          <p className="text-xs text-gray-400 mt-2 text-center">
            Press Enter to send • {history.length} messages
          </p>
        </div>
      </div>

      {/* keyframes for your little animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-slide-up { animation: slide-up 0.6s ease-out; }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}

