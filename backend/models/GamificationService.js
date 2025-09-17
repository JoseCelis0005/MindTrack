// services/GamificationService.js

const Achievement = require('../models/Achievement');
const UserAchievement = require('../models/UserAchievement');
const User = require('../models/User');

const achievementConditions = [
  { name: 'Racha de 3 Días', condition: (stats) => stats.streak >= 3 },
  { name: 'Racha de 7 Días', condition: (stats) => stats.streak >= 7 },
  { name: 'Primeros Pasos', condition: (stats) => stats.total_points >= 50 },
  { name: 'Acumulador de Puntos', condition: (stats) => stats.total_points >= 500 },
  { name: 'Mente Maestra', condition: (stats) => stats.total_points >= 2000 },
];

const GamificationService = {
  async checkAndAwardAchievements(userId) {
    // Log para saber que la función se inició
    console.log(`\n--- [GamificationService] Iniciando revisión para userId: ${userId} ---`);
    try {
      // 1. Obtenemos los datos del usuario
      const userStats = await User.findById(userId);
      console.log('[LOG] Estadísticas del usuario obtenidas:', userStats);

      if (!userStats) {
        console.error('[ERROR] No se encontraron estadísticas para el usuario. Deteniendo.');
        return;
      }

      // 2. Obtenemos los logros que ya tiene
      const ownedAchievements = await UserAchievement.getByUserId(userId);
      const userOwnedNames = new Set(ownedAchievements.map(r => r.achievements.name));
      console.log('[LOG] Logros que el usuario ya posee:', userOwnedNames);
      
      let totalPointsToAdd = 0;

      // 3. Iteramos sobre cada regla de logro
      console.log('\n--- Evaluando Reglas de Logros ---');
      for (const achRule of achievementConditions) {
        console.log(`\nEvaluando: "${achRule.name}"`);

        const yaLoTiene = userOwnedNames.has(achRule.name);
        const cumpleCondicion = achRule.condition(userStats);

        console.log(`  - ¿Ya lo tiene?: ${yaLoTiene}`);
        console.log(`  - ¿Cumple la condición?: ${cumpleCondicion}`);

        // 4. ¿Se cumplen ambas condiciones para ganar?
        if (!yaLoTiene && cumpleCondicion) {
          console.log(`  --> ¡CONDICIONES CUMPLIDAS! Intentando desbloquear "${achRule.name}"...`);
          
          const achievementData = await Achievement.findByName(achRule.name);
          console.log('  --> Datos del logro encontrados en la BD:', achievementData);

          if (achievementData) {
            await UserAchievement.unlock(userId, achievementData.id);
            totalPointsToAdd += achievementData.points_value;
            console.log(`  --> ¡ÉXITO! "${achRule.name}" desbloqueado.`);
          } else {
            console.error(`  --> ¡ERROR! El logro "${achRule.name}" se cumplió, pero no se encontró en la tabla 'achievements' de la base de datos.`);
          }
        }
      }
      console.log('--- Fin de la evaluación ---');

      // 5. Verificamos si hay que sumar puntos
      if (totalPointsToAdd > 0) {
        console.log(`\n[LOG] Intentando sumar ${totalPointsToAdd} puntos de logros al usuario...`);
        await User.addAchievementPoints(userId, totalPointsToAdd);
        console.log('[LOG] ¡Puntos sumados con éxito!');
      } else {
        console.log('\n[LOG] No se ganaron nuevos puntos de logros en esta revisión.');
      }
      console.log('--- [GamificationService] Revisión completada ---');

    } catch (error) {
      console.error('--- [ERROR GRAVE] Ocurrió un error en GamificationService ---', error);
    }
  },
};

module.exports = GamificationService;