import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, GraduationCap, Sparkles } from 'lucide-react';

const formatTime = (date) => {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Welcome to the University Assistant portal! 👋 I am powered by a Java Spring Boot backend and Google Gemini. What would you like to know today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue.trim();
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: userText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Call our Java Spring Boot Backend
      const response = await fetch('http://localhost:8080/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userText })
      });

      const data = await response.json();

      const botResponse = {
        id: Date.now() + 1,
        sender: 'bot',
        text: data.response || "Something went wrong on the server.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      const errorResponse = {
        id: Date.now() + 1,
        sender: 'bot',
        text: "Error: Unable to connect to the Java backend. Make sure it is running on port 8080.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="bot-avatar">
          <GraduationCap size={28} />
        </div>
        <div className="header-info">
          <h1>UnivAI Assistant (Java Backend)</h1>
          <p><span className="status-dot"></span> Online and ready to help</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '15px', color: 'rgba(255,255,255,0.6)' }}>
          <Bot size={20} />
          <Sparkles size={20} />
        </div>
      </header>

      {/* Chat Area */}
      <div className="chat-area">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
            <div className={`message-bubble`}>
              {msg.text.split('\n').map((line, i) => (
                <span key={i}>{line}<br /></span>
              ))}
              <span className="message-time">{formatTime(msg.timestamp)}</span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message-wrapper bot">
            <div className="message-bubble typing-bubble">
              <div className="typing-indicator">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <form onSubmit={handleSendMessage} className="input-form">
          <input
            type="text"
            className="input-field"
            placeholder="Ask about admissions, courses, hostels..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            autoFocus
          />
          <button
            type="submit"
            className="send-btn"
            disabled={!inputValue.trim() || isTyping}
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
