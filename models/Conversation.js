import mongoose from "mongoose";

// This defines the structure for a single message within a conversation.
const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'bot'], // Messages can only be from 'user' or 'bot'
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// This is the main model for an entire chat session.
const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links this conversation to a specific user document
    required: true,
  },
  title: {
    type: String,
    default: 'New Chat', // A default title for the chat history sidebar
  },
  messages: [messageSchema], // An array that will hold all messages for this chat
}, { timestamps: true });

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;