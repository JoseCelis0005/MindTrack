// controllers/recommendationController.js
const Recommendation = require('../models/Recommendation');
const AIService = require('../services/AIService');

const recommendationController = {
  // Obtener recomendaciones del usuario
  getUserRecommendations: async (req, res) => {
    try {
      const { userId } = req.params;
      
      console.log('🟢 Obteniendo recomendaciones para usuario:', userId);
      
      const recommendations = await Recommendation.getUnreadByUserId(userId);
      
      res.json({
        success: true,
        recommendations: recommendations.map(rec => ({
          id: rec.id,
          text: rec.recommendation_text,
          generated_at: rec.generated_at,
          is_read: rec.is_read
        }))
      });
      
    } catch (error) {
      console.error('❌ Error al obtener recomendaciones:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor'
      });
    }
  },

  // Generar nuevas recomendaciones con IA
  generateRecommendations: async (req, res) => {
    try {
      const { userId } = req.body;
      
      console.log('🟢 Generando recomendaciones para usuario:', userId);
      
      // Obtener datos del usuario para el análisis
      const userHabits = await Recommendation.getUserHabitsForAnalysis(userId);
      const userStats = await Recommendation.getUserStats(userId);
      
      if (userHabits.length === 0) {
        return res.json({
          success: true,
          recommendations: [{
            id: 'default',
            text: '¡Comienza registrando tus primeros hábitos para recibir recomendaciones personalizadas! 🌟',
            generated_at: new Date().toISOString(),
            is_read: false
          }]
        });
      }

      // Generar recomendaciones con IA
      const aiRecommendations = await AIService.generateRecommendations(userHabits, userStats);
      
      // Guardar las recomendaciones en la base de datos
      const savedRecommendations = [];
      for (const recText of aiRecommendations) {
        const recommendation = await Recommendation.create({
          user_id: userId,
          recommendation_text: recText,
          is_read: false
        });
        savedRecommendations.push(recommendation);
      }

      res.json({
        success: true,
        recommendations: savedRecommendations.map(rec => ({
          id: rec.id,
          text: rec.recommendation_text,
          generated_at: rec.generated_at,
          is_read: rec.is_read
        }))
      });
      
    } catch (error) {
      console.error('❌ Error al generar recomendaciones:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor'
      });
    }
  },

  // Marcar recomendación como leída
  markAsRead: async (req, res) => {
    try {
      const { recommendationId } = req.params;
      
      console.log('🟢 Marcando recomendación como leída:', recommendationId);
      
      const recommendation = await Recommendation.markAsRead(recommendationId);
      
      res.json({
        success: true,
        message: 'Recomendación marcada como leída',
        recommendation
      });
      
    } catch (error) {
      console.error('❌ Error al marcar recomendación como leída:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor'
      });
    }
  },

  // Obtener historial de recomendaciones
  getRecommendationHistory: async (req, res) => {
    try {
      const { userId } = req.params;
      
      console.log('🟢 Obteniendo historial de recomendaciones para usuario:', userId);
      
      const history = await Recommendation.getHistoryByUserId(userId);
      
      res.json({
        success: true,
        history: history.map(rec => ({
          id: rec.id,
          text: rec.recommendation_text,
          generated_at: rec.generated_at,
          is_read: rec.is_read
        }))
      });
      
    } catch (error) {
      console.error('❌ Error al obtener historial de recomendaciones:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor'
      });
    }
  }
};

module.exports = recommendationController;