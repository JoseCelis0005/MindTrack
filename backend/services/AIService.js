// services/AIService.js
class AIService {
  // Método para generar recomendaciones usando OpenAI
  static async generateRecommendationsWithOpenAI(userHabits, userStats) {
    // Aquí integrarías con la API de OpenAI
    // Por ahora simulamos la respuesta
    
    const prompt = this.buildPrompt(userHabits, userStats);
    console.log('🤖 Prompt para IA:', prompt);
    
    // Simulación de respuesta de IA
    return this.getMockRecommendations(userHabits, userStats);
  }

  // Método para generar recomendaciones usando un servicio alternativo
  static async generateRecommendationsWithHuggingFace(userHabits, userStats) {
    // Integración con Hugging Face u otros servicios
    return this.getMockRecommendations(userHabits, userStats);
  }

  // Método principal que puedes cambiar según el proveedor
  static async generateRecommendations(userHabits, userStats) {
    try {
      // Por defecto usamos OpenAI, pero puedes cambiar esto
      return await this.generateRecommendationsWithOpenAI(userHabits, userStats);
    } catch (error) {
      console.error('Error con servicio de IA principal, usando alternativo:', error);
      // Fallback a otro servicio o recomendaciones predefinidas
      return this.getFallbackRecommendations(userHabits, userStats);
    }
  }

  // Construir el prompt para la IA
  static buildPrompt(userHabits, userStats) {
    const habitsSummary = userHabits.map(habit => 
      `${habit.habits.name}: ${habit.value}${habit.habits.unit || ''} el ${habit.entry_date}`
    ).join('\n');

    return `Como asistente de salud y bienestar, analiza los siguientes hábitos de un usuario y genera 3 recomendaciones personalizadas y específicas:

Hábitos recientes del usuario:
${habitsSummary}

Estadísticas del usuario:
- Racha actual: ${userStats.streak} días
- Puntos totales: ${userStats.total_points}
- Nivel: ${userStats.current_level}

Genera 3 recomendaciones cortas, prácticas y alentadoras basadas en sus patrones. Sé específico y sugiere mejoras concretas.`;
  }

  // Recomendaciones mock para desarrollo
  static getMockRecommendations(userHabits, userStats) {
    const recommendations = [
      "Basado en tu registro de sueño, intenta mantener un horario constante de descanso. ¡Tu cuerpo te lo agradecerá! 😴",
      "Veo que has sido consistente con el ejercicio. ¿Has considerado agregar 5 minutos más a tu rutina? 💪",
      "Tu nivel de estrés ha estado bien, pero recuerda tomar pausas activas durante tus sesiones de estudio. 🧘‍♂️"
    ];

    // Personalizar basado en los hábitos reales
    const hasLowSleep = userHabits.some(h => 
      h.habits.name.includes('sueño') && h.value < 7
    );
    
    const hasHighStress = userHabits.some(h => 
      h.habits.name.includes('estrés') && h.value > 7
    );

    if (hasLowSleep) {
      recommendations[0] = "Noto que tu sueño ha estado por debajo de lo ideal. Intenta crear una rutina relajante antes de dormir, como leer o meditar. 🌙";
    }

    if (hasHighStress) {
      recommendations[2] = "Tu nivel de estrés parece elevado. Te recomiendo practicar respiración profunda 5 minutos al día. 🌿";
    }

    return recommendations;
  }

  // Recomendaciones de fallback
  static getFallbackRecommendations(userHabits, userStats) {
    return [
      "¡Mantén tu racha de ${userStats.streak} días! La consistencia es clave para formar hábitos duraderos. 🔥",
      "Recuerda hidratarte bien durante el día. El agua es esencial para tu rendimiento mental y físico. 💧",
      "Celebra tus logros, por pequeños que sean. ¡Cada paso cuenta en tu journey de bienestar! 🎉"
    ];
  }
}

module.exports = AIService;