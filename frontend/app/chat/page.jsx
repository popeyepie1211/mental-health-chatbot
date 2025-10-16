"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, MessageSquare, Menu, Plus, Send, User, X } from "lucide-react";
import { format } from "date-fns";
import apiClient from "../../lib/api";
import { useAuth } from "../../hooks/useAuth";

function cn(...classes) { return classes.filter(Boolean).join(' '); }
const Button = React.forwardRef(({ className, ...props }, ref) => <button className={cn(className)} ref={ref} {...props} />);
Button.displayName = "Button";
const Input = React.forwardRef(({ className, ...props }, ref) => <input className={cn(className)} ref={ref} {...props} />);
Input.displayName = "Input";
const ScrollArea = React.forwardRef(({ className, children, ...props }, ref) => <div ref={ref} className={cn("h-full w-full", className)} {...props}>{children}</div>);
ScrollArea.displayName = "ScrollArea";

const TypingIndicator = () => ( <div className="flex space-x-1 items-center p-2"> <motion.div className="w-2 h-2 rounded-full bg-slate-500" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity }} /> <motion.div className="w-2 h-2 rounded-full bg-slate-500" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }} /> <motion.div className="w-2 h-2 rounded-full bg-slate-500" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.4 }} /> </div> );
const UserAvatar = ({ className }) => ( <div className={cn("w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-sm font-medium shadow", className)}> <User className="w-4 h-4" /> </div> );
const BotAvatar = ({ className }) => ( <div className={cn("w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white shadow", className)}> <Brain className="w-4 h-4" /> </div> );
const ChatHistoryItem = ({ text, active, onClick }) => ( <motion.div onClick={onClick} whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.05)" }} className={cn("flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors duration-200", active ? "bg-black/10" : "")}> <MessageSquare className="w-4 h-4 text-slate-500 flex-shrink-0" /> <span className="truncate text-sm text-slate-700 font-medium">{text}</span> </motion.div> );

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const fetchConversationList = async () => {
    if (user) {
      try {
        const convos = await apiClient.getConversationList();
        setConversations(convos);
      } catch (err) {
        console.error("Failed to fetch conversation list", err);
        setError("Could not load your chat history.");
      }
    }
  };

  useEffect(() => { fetchConversationList(); }, [user]);

  const handleSelectConversation = async (conversationId) => {
    if (conversationId === activeConversationId) return;
    setLoading(true);
    setMessages([]);
    try {
      const msgs = await apiClient.getConversationMessages(conversationId);
      setMessages(msgs);
      setActiveConversationId(conversationId);
      setSidebarOpen(false);
    } catch (err) {
      console.error("Failed to fetch conversation messages", err);
      setError("Could not load this conversation.");
    } finally {
      setLoading(false);
    }
  };
  
  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setInput("");
    setSidebarOpen(false);
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.parentElement.scrollTop = scrollRef.current.parentElement.scrollHeight;
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const newUserMessage = { role: "user", content: input, timestamp: new Date() };
    setMessages((prev) => [...prev, newUserMessage]);
    const currentInput = input;
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.sendMessage(currentInput, activeConversationId);
      if (res && res.reply) {
        setMessages((prev) => [...prev, { role: 'bot', content: res.reply, timestamp: new Date() }]);
        if (!activeConversationId) {
          setActiveConversationId(res.conversationId);
          fetchConversationList();
        }
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [...prev, { role: "bot", content: "❌ An error occurred. Please try again.", timestamp: new Date() }]);
      setError("Failed to connect to the chatbot.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const sidebarVariants = {
    open: { x: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
    closed: { x: "-100%", transition: { type: "spring", stiffness: 300, damping: 30 } },
  };

  return (
    <div className="min-h-screen w-full flex font-sans text-slate-800">
       <motion.div
         className="absolute h-full z-20 w-64 bg-white/70 backdrop-blur-xl border-r border-white/50 flex flex-col p-4"
         initial={false}
         animate={isSidebarOpen ? "open" : "closed"}
         variants={sidebarVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">History</h2>
            <Button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-500 hover:text-slate-800 hover:bg-black/5 rounded-full h-8 w-8 flex items-center justify-center">
              <X className="w-5 h-5" />
            </Button>
          </div>
          <Button onClick={handleNewChat} className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:shadow-lg hover:shadow-orange-500/20 text-white font-semibold flex items-center justify-center gap-2 mb-4 rounded-lg py-2 transition-shadow">
            <Plus className="w-4 h-4" /> New Chat
          </Button>
          <div className="flex-1 overflow-y-auto -mr-4 pr-3">
              <ScrollArea>
                  <div className="flex flex-col gap-2">
                      {conversations.length > 0 ? (
                        conversations.map((convo) => (
                          <ChatHistoryItem
                            key={convo._id}
                            text={convo.title}
                            active={convo._id === activeConversationId}
                            onClick={() => handleSelectConversation(convo._id)}
                          />
                        ))
                      ) : (
                        <p className="text-sm text-slate-500 text-center p-4">No chat history yet.</p>
                      )}
                  </div>
              </ScrollArea>
           </div>
       </motion.div>

      <div className="flex-1 flex flex-col h-screen" style={{ background: `radial-gradient(125% 125% at -2% 101%, rgba(245, 87, 2, 0.4) 10.5%, rgba(245, 140, 2, 0.3) 17.5%, rgba(238, 174, 202, 0.4) 40%, rgba(202, 179, 214, 0.5) 65%, rgba(148, 201, 233, 0.6) 100%)` }}>
        <header className="flex items-center p-4 bg-white/50 backdrop-blur-lg border-b border-white/40 h-16">
          <Button onClick={() => setSidebarOpen(true)} className="mr-2 text-slate-600 rounded-full h-9 w-9 flex items-center justify-center hover:bg-black/5">
            <Menu className="w-6 h-6" />
          </Button>
          <h1 className="text-xl font-bold text-slate-800">
            <span className="gradient-text-theme">Calm</span>Quest AI
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-4xl mx-auto h-full">
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                  className={`flex items-start mb-6 gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "bot" && <BotAvatar />}
                  <div className="flex flex-col max-w-[80%]" style={{ alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div className={cn("p-4 rounded-2xl shadow-lg", msg.role === "user" ? "bg-gradient-to-br from-orange-500 to-amber-500 rounded-br-none text-white" : "bg-white shadow-lg border border-slate-100 rounded-bl-none text-slate-800")}>
                      {msg.content}
                    </div>
                    {msg.timestamp && (<span className="text-xs mt-2 px-1 text-slate-600">{format(new Date(msg.timestamp), "h:mm a")}</span>)}
                  </div>
                   {msg.role === "user" && <UserAvatar />}
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && ( <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-3"> <BotAvatar /> <div className="p-2 rounded-2xl shadow-lg bg-white border border-slate-100 rounded-bl-none"><TypingIndicator /></div> </motion.div> )}
             {messages.length === 0 && !loading && !activeConversationId && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-600">
                <Brain className="w-16 h-16 mb-4 text-orange-500" />
                <h2 className="text-2xl font-bold mb-2 text-slate-900">How can I assist you today?</h2>
                <p className="mb-6 max-w-md">Start a new conversation or select one from your history.</p>
              </div>
            )}
            <div ref={scrollRef} />
           </div>
        </div>

        <div className="p-4 bg-white/50 backdrop-blur-lg border-t border-white/40">
          <div className="max-w-4xl mx-auto flex gap-4 items-center">
            <Input
              placeholder="Ask about mindfulness, meditation..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 rounded-full py-3 px-6 bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-orange-500 transition-all duration-300 h-12 shadow-inner"
            />
            <Button onClick={handleSend} disabled={loading || !input.trim()} className="rounded-full w-12 h-12 p-0 flex-shrink-0 bg-gradient-to-br from-orange-500 to-amber-500 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300 disabled:opacity-50 disabled:shadow-none ring-offset-background focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 flex items-center justify-center">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Send className="h-5 w-5 text-white" />
              </motion.div>
            </Button>
          </div>
        </div>
      </div>
      <style>{`.gradient-text-theme { background: linear-gradient(to right, #F55702, #F58C02); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }`}</style>
    </div>
  );
}