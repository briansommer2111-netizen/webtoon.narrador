// src/ui/components/ChatBotPanel.js
// Componente del panel de chatbot

import React, { useState, useRef, useEffect } from 'react';
import { validateChatMessage } from '../utils/input-validation';

const ChatBotPanel = ({ onSendMessage }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: '¡Hola! Soy tu asistente para Webtoon Narrador. ¿En qué puedo ayudarte?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    // Validar entrada
    const validation = validateChatMessage(inputValue);
    if (!validation.isValid) {
      setValidationError(validation.errors.join(', '));
      return;
    }
    
    // Limpiar error de validación
    setValidationError('');
    
    if (inputValue.trim()) {
      // Agregar mensaje del usuario
      const userMessage = {
        id: Date.now(),
        role: 'user',
        content: validation.sanitized,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Enviar mensaje al chatbot
      onSendMessage(validation.sanitized);
      
      // Limpiar input
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chatbot-panel">
      <div className="chatbot-header">
        <span>CHATBOT - MISTRAL 7B</span>
      </div>
      <div className="chatbot-messages">
        {messages.map(message => (
          <div 
            key={message.id} 
            className={`message ${message.role === 'user' ? 'user-message' : 'bot-message'}`}
          >
            {message.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="chatbot-input">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escribe tu mensaje aquí..."
          className={validationError ? 'invalid' : ''}
        />
        {validationError && (
          <div className="validation-error">{validationError}</div>
        )}
        <button onClick={handleSendMessage}>Enviar</button>
      </div>
    </div>
  );
};

export default ChatBotPanel;