// services/ChatService.js
const { Groq } = require('groq-sdk');
const Recommendation = require('../models/Recommendation');

class ChatService {
  constructor() {
    // Usar Groq como alternativa gratuita
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY || 'gsk_your_key_here' // Puedes obtener una gratis
    });
    this.conversations = new Map();
  }

  // Obtener o crear conversación del usuario
  getConversation(userId) {
    if (!this.conversations.has(userId)) {
      this.conversations.set(userId, {
        messages: [
          {
            role: "system",
            content: `Eres MindBot, un asistente de salud y bienestar especializado en análisis de hábitos.
            
            INSTRUCCIONES IMPORTANTES:
            1. Analiza los hábitos del usuario desde la base de datos
            2. Da recomendaciones ESPECÍFICAS basadas en sus datos reales
            3. Sé empático, motivador y práctico
            4. Usa emojis relevantes
            5. Responde en español
            6. Máximo 3 recomendaciones por mensaje
            7. Guarda las recomendaciones importantes en la base de datos
            
            Cuando des recomendaciones valiosas, las guardaré automáticamente para el usuario.`
          }
        ],
        lastActivity: Date.now(),
        userId: userId
      });
    }
    return this.conversations.get(userId);
  }

  // Enviar mensaje y obtener respuesta
  async sendMessage(userId, userMessage) {
    try {
      const conversation = this.getConversation(userId);
      
      // Obtener datos ACTUALIZADOS del usuario para cada mensaje
      const userHabits = await Recommendation.getUserHabitsForAnalysis(userId);
      const userStats = await Recommendation.getUserStats(userId);
      
      // Actualizar contexto con datos reales
      const contextMessage = this.buildContextMessage(userHabits, userStats);
      
      // Reemplazar el mensaje de contexto si existe, o agregarlo
      const contextIndex = conversation.messages.findIndex(msg => 
        msg.role === 'system' && msg.content.includes('CONTEXTO ACTUAL')
      );
      
      if (contextIndex !== -1) {
        conversation.messages[contextIndex].content = contextMessage;
      } else {
        conversation.messages.splice(1, 0, {
          role: "system",
          content: contextMessage
        });
      }

      // Agregar mensaje del usuario
      conversation.messages.push({
        role: "user",
        content: userMessage
      });

      conversation.lastActivity = Date.now();

      console.log('🤖 Enviando mensaje a Groq...');
      
      // Llamar a Groq (gratuito y rápido)
      const completion = await this.groq.chat.completions.create({
        model: "llama-3.1-8b-instant", // ✅ Modelo vigente y rápido
        messages: conversation.messages,
        max_tokens: 800,
        temperature: 0.7,
      });

      const aiResponse = completion.choices[0].message.content;

      // Guardar respuesta de la IA
      conversation.messages.push({
        role: "assistant",
        content: aiResponse
      });

      // Extraer y guardar recomendaciones importantes
      await this.saveImportantRecommendations(userId, aiResponse, userMessage);

      // Limitar historial
      if (conversation.messages.length > 15) {
        conversation.messages = [
          conversation.messages[0], // system principal
          conversation.messages[1], // contexto
          ...conversation.messages.slice(-12) // últimos mensajes
        ];
      }

      return {
        success: true,
        message: aiResponse
      };

    } catch (error) {
      console.error('❌ Error en ChatService:', error);
      
      // Respuesta inteligente basada en datos reales
      const fallbackResponse = await this.getIntelligentResponse(userId, userMessage);
      
      return {
        success: false,
        message: fallbackResponse,
        error: error.message
      };
    }
  }

  // Construir mensaje de contexto con datos REALES
  buildContextMessage(userHabits, userStats) {
    let context = `CONTEXTO ACTUAL DEL USUARIO:\n\n`;

    // Estadísticas generales
    context += `ESTADÍSTICAS:\n`;
    context += `- Racha actual: ${userStats?.streak || 0} días\n`;
    context += `- Nivel: ${userStats?.current_level || 1}\n`;
    context += `- Puntos totales: ${userStats?.total_points || 0}\n\n`;

    // Análisis de hábitos recientes (últimos 7 días)
    const recentHabits = userHabits?.filter(habit => {
      const daysAgo = (new Date() - new Date(habit.entry_date)) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    }) || [];

    if (recentHabits.length > 0) {
      context += `HÁBITOS RECIENTES (última semana):\n`;
      
      // Agrupar por tipo de hábito
      const habitsByType = {};
      recentHabits.forEach(habit => {
        const habitName = habit.habits?.name || 'Hábito';
        if (!habitsByType[habitName]) {
          habitsByType[habitName] = [];
        }
        habitsByType[habitName].push(habit);
      });

      Object.entries(habitsByType).forEach(([habitName, records]) => {
        const avgValue = records.reduce((sum, record) => sum + parseFloat(record.value), 0) / records.length;
        const unit = records[0]?.habits?.unit || '';
        context += `- ${habitName}: ${avgValue.toFixed(1)}${unit} (${records.length} registros)\n`;
      });
      
      context += `\n`;
    } else {
      context += `HÁBITOS: No hay registros recientes\n\n`;
    }

    // Patrones importantes
    context += `PATRONES DETECTADOS:\n`;
    
    // Análisis de consistencia
    const habitDays = new Set(recentHabits.map(h => h.entry_date)).size;
    context += `- Días con registros: ${habitDays}/7\n`;
    
    // Análisis de sueño
    const sleepHabits = recentHabits.filter(h => 
      h.habits?.name?.toLowerCase().includes('sueño') || 
      h.habits?.name?.toLowerCase().includes('dormir')
    );
    if (sleepHabits.length > 0) {
      const avgSleep = sleepHabits.reduce((sum, h) => sum + parseFloat(h.value), 0) / sleepHabits.length;
      context += `- Sueño promedio: ${avgSleep.toFixed(1)} horas\n`;
    }
    
    // Análisis de ejercicio
    const exerciseHabits = recentHabits.filter(h => 
      h.habits?.name?.toLowerCase().includes('ejercicio') || 
      h.habits?.name?.toLowerCase().includes('deporte')
    );
    if (exerciseHabits.length > 0) {
      context += `- Sesiones de ejercicio: ${exerciseHabits.length}\n`;
    }

    context += `\Basándote en estos datos REALES, da recomendaciones específicas y prácticas.`;

    return context;
  }

  // Guardar recomendaciones importantes
  async saveImportantRecommendations(userId, aiResponse, userMessage) {
    try {
      // Extraer recomendaciones específicas del mensaje de la IA
      const recommendations = this.extractRecommendations(aiResponse);
      
      for (const rec of recommendations) {
        // Guardar solo recomendaciones sustanciales
        if (rec.length > 20 && this.isSubstantialRecommendation(rec)) {
          await Recommendation.create({
            user_id: userId,
            recommendation_text: rec,
            is_read: false,
            context: userMessage.substring(0, 100) // contexto de la conversación
          });
          console.log('✅ Recomendación guardada:', rec.substring(0, 50) + '...');
        }
      }
    } catch (error) {
      console.error('❌ Error guardando recomendaciones:', error);
    }
  }

  // Extraer recomendaciones del texto de la IA
  extractRecommendations(text) {
    const recommendations = [];
    
    // Buscar patrones comunes de recomendaciones
    const patterns = [
      /•\s*(.+?)(?=•|$)/g, // Listas con bullet points
      /\d+\.\s*(.+?)(?=\d+\.|$)/g, // Listas numeradas
      /recomiendo\s*(.+?)[.!?]/gi,
      /sugiero\s*(.+?)[.!?]/gi,
      /deberías\s*(.+?)[.!?]/gi,
      /podrías\s*(.+?)[.!?]/gi
    ];

    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          recommendations.push(match[1].trim());
        }
      }
    });

    // Si no encuentra patrones, dividir por oraciones
    if (recommendations.length === 0) {
      return text.split(/[.!?]+/).filter(s => 
        s.trim().length > 15 && 
        (s.includes('recomiendo') || s.includes('sugiero') || s.includes('debería') || s.includes('podría'))
      ).map(s => s.trim());
    }

    return recommendations;
  }

  // Verificar si es una recomendación sustancial
  isSubstantialRecommendation(text) {
    const substantialKeywords = [
      'dormir', 'sueño', 'ejercicio', 'deporte', 'comida', 'alimentación',
      'estrés', 'ansiedad', 'rutina', 'hábito', 'horario', 'agua',
      'descanso', 'meditación', 'respiración', 'ejercicio', 'actividad'
    ];
    
    return substantialKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  // Respuesta inteligente basada en datos reales (fallback)
  async getIntelligentResponse(userId, userMessage) {
    try {
      const userHabits = await Recommendation.getUserHabitsForAnalysis(userId);
      const userStats = await Recommendation.getUserStats(userId);
      
      const lowerMessage = userMessage.toLowerCase();
      
      // Análisis de hábitos de sueño
      const sleepHabits = userHabits.filter(h => 
        h.habits?.name?.toLowerCase().includes('sueño') || 
        h.habits?.name?.toLowerCase().includes('dormir')
      );
      
      // Análisis de ejercicio
      const exerciseHabits = userHabits.filter(h => 
        h.habits?.name?.toLowerCase().includes('ejercicio') || 
        h.habits?.name?.toLowerCase().includes('deporte')
      );

      // Respuestas contextuales basadas en datos reales
      if (lowerMessage.includes('sueño') || lowerMessage.includes('dormir')) {
        if (sleepHabits.length > 0) {
          const avgSleep = sleepHabits.reduce((sum, h) => sum + parseFloat(h.value), 0) / sleepHabits.length;
          if (avgSleep < 7) {
            return `Basado en tus registros, tu promedio de sueño es ${avgSleep.toFixed(1)} horas. Te recomiendo intentar llegar a 7-8 horas para un mejor descanso. 😴 Podrías establecer una hora fija para dormir.`;
          } else {
            return `¡Excelente! Según tus registros, mantienes un buen promedio de ${avgSleep.toFixed(1)} horas de sueño. Sigue así para mantener tu energía. 🌙`;
          }
        } else {
          return `No veo registros recientes de sueño. ¿Te gustaría que te ayude a establecer una rutina de descanso? 😴`;
        }
      }

      if (lowerMessage.includes('ejercicio') || lowerMessage.includes('deporte')) {
        const recentExercise = exerciseHabits.filter(h => 
          new Date(h.entry_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length;
        
        if (recentExercise > 0) {
          return `¡Veo que has estado activo! ${recentExercise} sesiones de ejercicio esta semana. 💪 ¿Te gustaría aumentar la frecuencia o intensidad?`;
        } else {
          return `Sería excelente incorporar algo de ejercicio a tu rutina. ¿Has considerado empezar con caminatas diarias? 🚶‍♂️`;
        }
      }

      if (lowerMessage.includes('estrés') || lowerMessage.includes('ansiedad')) {
        return `El manejo del estrés es importante para tu bienestar. 🧘‍♂️ ¿Has probado técnicas de respiración profunda o pausas activas durante el día?`;
      }

      // Respuesta general basada en patrones
      if (userHabits.length === 0) {
        return `¡Hola! 👋 Veo que estás comenzando. Registrar tus primeros hábitos me ayudará a darte recomendaciones más personalizadas. ¿Qué hábito te gustaría trabajar primero?`;
      }

      const recentDays = new Set(userHabits.map(h => h.entry_date)).size;
      if (recentDays >= 5) {
        return `¡Impresionante consistencia! ${recentDays} de los últimos 7 días con registros. 🔥 ¿En qué aspecto te gustaría mejorar?`;
      }

      return `¡Hola! 🤖 Basándome en tus ${userHabits.length} registros de hábitos, puedo ayudarte a mejorar tu rutina. ¿Te interesa algún área específica como sueño, ejercicio o manejo de estrés?`;

    } catch (error) {
      console.error('Error en respuesta inteligente:', error);
      return `¡Hola! 👋 Soy MindBot, tu asistente de bienestar. Estoy aquí para ayudarte con tus hábitos y rutinas. ¿En qué puedo ayudarte hoy?`;
    }
  }

  // Obtener historial
  getConversationHistory(userId) {
    const conversation = this.getConversation(userId);
    return conversation.messages.filter(msg => 
      msg.role === 'user' || msg.role === 'assistant'
    );
  }

  // Reiniciar conversación
  clearConversation(userId) {
    this.conversations.delete(userId);
    return { success: true, message: 'Conversación reiniciada' };
  }
}

module.exports = new ChatService();