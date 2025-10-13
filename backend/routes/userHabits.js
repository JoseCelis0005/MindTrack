const express = require('express');
const router = express.Router();
const userHabitsController = require('../controllers/userHabitsController');

router.post('/', userHabitsController.recordUserHabits);
router.get('/today', userHabitsController.getUserHabitsToday);

module.exports = router;