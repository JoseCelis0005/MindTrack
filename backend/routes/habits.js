const express = require('express');
const router = express.Router();
const habitConfigController = require('../controllers/habitConfigController');

router.get('/', habitConfigController.getHabits);
router.post('/', habitConfigController.createHabit);
router.put('/:id', habitConfigController.updateHabit);
router.delete('/:id', habitConfigController.deleteHabit);
router.get('/active', habitConfigController.getActiveHabits);

// Nuevas rutas para logros
router.get('/with-achievements', habitConfigController.getHabitsWithAchievements);
router.post('/link-achievement', habitConfigController.linkAchievement);
router.post('/unlink-achievement', habitConfigController.unlinkAchievement);
router.get('/:habitId/available-achievements', habitConfigController.getAvailableAchievements);

router.post('/create-achievement', habitConfigController.createAchievement);
router.get('/achievements', habitConfigController.getAllAchievements);
router.get('/user/:userId/achievements', habitConfigController.getUserAchievements);

module.exports = router;