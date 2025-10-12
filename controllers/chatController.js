import Conversation from '../models/Conversation.js';
import axios from 'axios';

// --- Get all conversation titles for a user (for the sidebar) ---
export const getConversationList = async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.id })
      .select("title updatedAt")
      .sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching conversation list." });
  }
};

// --- Get all messages for a specific conversation ---
export const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOne({ _id: conversationId, userId: req.user.id });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }
    res.json(conversation.messages);
  } catch (error) {
    res.status(500).json({ message: "Error fetching messages." });
  }
};

// --- Handle a new message from the user ---
export const handleNewMessage = async (req, res) => {
  const { message, conversationId } = req.body;
  const userId = req.user.id;

  try {
    let conversation;

    if (!conversationId) {
      conversation = new Conversation({ userId, messages: [] });
    } else {
      conversation = await Conversation.findOne({ _id: conversationId, userId });
    }

    if (!conversation) return res.status(404).json({ message: "Conversation not found." });

    conversation.messages.push({ role: 'user', content: message });

    // --- Call your FastAPI LLM (CORRECTED) ---
    const llmResponse = await axios.post('http://127.0.0.1:8000/send-message', {
        // These keys now match the Pydantic model in main.py
        user_id: userId,
        message: message, 
    });
    
    // The key in your Python response is "reply"
    const botReply = llmResponse.data.reply;
    // --- End LLM Call ---

    conversation.messages.push({ role: 'bot', content: botReply });
    
    if (conversation.messages.length <= 2) {
      conversation.title = message.substring(0, 40);
    }

    await conversation.save();
    
    res.status(201).json({ reply: botReply, conversationId: conversation._id });

  } catch (error) {
    console.error("Error handling message:", error);
    res.status(500).json({ message: "Error handling new message." });
  }
};