// components/ChatBot.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { sendChatMessage, getChatHistory, clearChat } from '../services/chatApi';
import './ChatBot.css';

const ChatBot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user?.id) {
      loadChatHistory();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatHistory = async () => {
    try {
      const response = await getChatHistory(user.id);
      if (response.success && response.history.length > 0) {
        setMessages(response.history);
      } else {
        setMessages([
          {
            role: 'assistant',
            content: `¡Hola ${user?.username || 'amigo'}! 👋 Soy MindBot, tu asistente personal de bienestar. 

Analizaré tus hábitos registrados en MindTrack para darte recomendaciones personalizadas y específicas. 

¿En qué área te gustaría trabajar hoy? 💫`
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      setMessages([
        {
          role: 'assistant',
          content: `¡Bienvenido a MindBot! 🤖 Estoy aquí para ayudarte a mejorar tus hábitos basándome en tus registros. 

¿En qué puedo asistirte hoy?`
        }
      ]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    const newUserMessage = { role: 'user', content: userMessage };
    setMessages(prev => [...prev, newUserMessage]);
    setLoading(true);

    try {
      const response = await sendChatMessage(user.id, userMessage);
      
      if (response.success) {
        const botMessage = { role: 'assistant', content: response.message };
        setMessages(prev => [...prev, botMessage]);
      } else {
        const errorMessage = { 
          role: 'assistant', 
          content: '🤖 Basándome en tus hábitos, veo oportunidades de mejora. ¿Te gustaría que profundice en algún área específica?' 
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { 
        role: 'assistant', 
        content: '🔍 Analizando tus registros... ¿Podrías contarme más sobre lo que te preocupa?' 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await clearChat(user.id);
      setMessages([
        {
          role: 'assistant',
          content: `¡Conversación reiniciada! 💫

Tus datos de hábitos siguen disponibles para análisis. ¿En qué aspecto de tu bienestar te gustaría trabajar hoy?`
        }
      ]);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const quickActions = [
    { label: '📊 Analizar mis hábitos', message: 'Analiza mis hábitos y dame recomendaciones' },
    { label: '😴 Calidad de sueño', message: '¿Cómo puedo mejorar mi sueño?' },
    { label: '💪 Rutina de ejercicio', message: 'Recomiéndame una rutina de ejercicio' },
    { label: '🍎 Alimentación', message: 'Consejos para mejor alimentación' },
    { label: '🧘‍♂️ Manejo de estrés', message: 'Cómo manejar mejor el estrés' }
  ];

  const handleQuickAction = (message) => {
    setInputMessage(message);
  };

  return (
    <div className="chatbot-fullscreen">
      {/* Header */}
      <div className="chatbot-header">
        <div className="header-content">
          <div className="chatbot-title">
            <span className="chatbot-avatar">🤖</span>
            <div>
              <h1>MindBot - Asistente de Bienestar</h1>
              <p>Analizando tus hábitos para recomendaciones personalizadas</p>
            </div>
          </div>
          <div className="user-info">
            <span>👤 {user?.username}</span>
            <span>🔥 Racha: {user?.streak || 0} días</span>
            <span>⭐ Nivel: {user?.current_level || 1}</span>
          </div>
        </div>
      </div>

      <div className="chatbot-content">
        {/* Panel de acciones rápidas */}
        {messages.length <= 2 && (
          <div className="quick-actions-panel">
            <h3>💡 Acciones Rápidas</h3>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickAction(action.message)}
                  className="quick-action-btn"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Área de mensajes */}
        <div className="chatbot-messages">
          {messages.map((message, index) => (
            <div 
              key={index}
              className={`message ${message.role === 'user' ? 'user-message' : 'bot-message'}`}
            >
              <div className="message-avatar">
                {message.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-content">
                {message.content.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="message bot-message">
              <div className="message-avatar">🤖</div>
              <div className="message-content typing-indicator">
                <span>Analizando tus hábitos</span>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="chatbot-input-area">
          <div className="input-container">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe tu mensaje o pregunta sobre tus hábitos..."
              disabled={loading}
              autoFocus
            />
            <button 
              type="submit" 
              disabled={!inputMessage.trim() || loading}
              className="send-btn"
            >
              {loading ? '⏳' : 'Enviar ➤'}
            </button>
          </div>
          <div className="chat-actions">
            <button 
              type="button"
              onClick={handleClearChat}
              className="action-btn secondary"
            >
              🔄 Nueva Conversación
            </button>
            <small>MindBot analiza tus hábitos en tiempo real para recomendaciones precisas</small>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;