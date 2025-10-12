import express from 'express';
import { protect } from '../middleware/authMiddleware.js'; // Changed 'authMiddleware' to 'protect'
import {
  getConversationList,
  getConversationMessages,
  handleNewMessage,
} from '../controllers/chatController.js';

const router = express.Router();

// Get list of all conversation titles for the logged-in user
// Protected by 'protect' middleware
router.get('/', protect, getConversationList);

// Get all messages from a specific conversation
// Protected by 'protect' middleware
router.get('/:conversationId', protect, getConversationMessages);

// Send a new message (creates a new conversation if one doesn't exist)
// Protected by 'protect' middleware
router.post('/chat', protect, handleNewMessage);

export default router;