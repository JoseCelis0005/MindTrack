// routes/chat.js
const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/message', chatController.sendMessage);
router.get('/history/:userId', chatController.getConversationHistory);
router.post('/clear', chatController.clearConversation);

module.exports = router;