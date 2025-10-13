const express = require('express');
const router = express.Router();
const habitConfigController = require('../controllers/habitConfigController');

router.get('/', habitConfigController.getHabits);
router.post('/', habitConfigController.createHabit);
router.put('/:id', habitConfigController.updateHabit);
router.delete('/:id', habitConfigController.deleteHabit);
router.get('/active', habitConfigController.getActiveHabits);

module.exports = router;