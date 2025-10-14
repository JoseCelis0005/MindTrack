// routes/recommendations.js
const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');

router.get('/user/:userId', recommendationController.getUserRecommendations);
router.post('/generate', recommendationController.generateRecommendations);
router.put('/:recommendationId/read', recommendationController.markAsRead);
router.get('/user/:userId/history', recommendationController.getRecommendationHistory);

module.exports = router;