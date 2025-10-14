// controllers/chatController.js
const ChatService = require('../services/ChatService');

const chatController = {
  // Enviar mensaje
  sendMessage: async (req, res) => {
    try {
      const { userId, message } = req.body;
      
      console.log('💬 Mensaje recibido:', { userId, message: message.substring(0, 50) + '...' });
      
      if (!userId || !message) {
        return res.status(400).json({
          success: false,
          error: 'userId y message son requeridos'
        });
      }

      const response = await ChatService.sendMessage(userId, message);
      
      res.json(response);
      
    } catch (error) {
      console.error('❌ Error en chatController:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  },

  // Obtener historial
  getConversationHistory: async (req, res) => {
    try {
      const { userId } = req.params;
      
      const history = ChatService.getConversationHistory(userId);
      
      res.json({
        success: true,
        history
      });
      
    } catch (error) {
      console.error('❌ Error obteniendo historial:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  },

  // Reiniciar conversación
  clearConversation: async (req, res) => {
    try {
      const { userId } = req.body;
      
      const result = ChatService.clearConversation(userId);
      
      res.json(result);
      
    } catch (error) {
      console.error('❌ Error reiniciando conversación:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  }
};

module.exports = chatController;