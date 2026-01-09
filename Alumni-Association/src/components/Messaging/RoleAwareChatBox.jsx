import React, { useState, useEffect, useRef } from "react";
import messageService from "../../services/messageService";
import webSocketService from "../../services/webSocketService";
import aiService from "../../services/aiService";
import { useAuth } from '../../context/AuthContext';

const RoleAwareChatBox = ({ activeChat, onClose }) => {
  const { user } = useAuth(); // Get current user from auth context
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [showFormattingSuggestion, setShowFormattingSuggestion] = useState(false);
  const [formattedMessage, setFormattedMessage] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Debug logging
  useEffect(() => {
    console.log('RoleAwareChatBox mounted with props:', { activeChat, user });
  }, [activeChat, user]);

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (activeChat) {
      fetchMessages();
      
      // Join chat room
      webSocketService.sendMessage({
        type: 'join_chat',
        userId: user?.id,
        otherUserId: activeChat.id
      });

      // Handle WebSocket messages
      const handleNewMessage = (data) => {
        if (data.type === 'new_message' && data.data) {
          // Check if this message is part of our conversation
          const message = data.data;
          if ((message.senderId._id === user?.id && message.receiverId._id === activeChat.id) ||
              (message.senderId._id === activeChat.id && message.receiverId._id === user?.id)) {
            setMessages(prev => [...prev, message]);
          }
        } else if (data.type === 'typing') {
          const typingData = data.data;
          if (typingData.senderId === activeChat.id) {
            setOtherUserTyping(true);
            // Clear typing indicator after 1 second
            setTimeout(() => setOtherUserTyping(false), 1000);
          }
        }
      };

      webSocketService.on('notification', handleNewMessage);

      return () => {
        webSocketService.off('notification', handleNewMessage);
      };
    }
  }, [activeChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    // Validate activeChat before making request
    if (!activeChat || !activeChat.id) {
      console.error('Cannot fetch messages: missing activeChat');
      setError("Cannot load messages: invalid chat session");
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching conversation with activeChat:', activeChat);
      
      const res = await messageService.getConversation(activeChat.id);
      setMessages(res.data.messages);
    } catch (err) {
      setError("Failed to load messages");
      console.error("Get conversation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const analyzeMessageWithAI = async (messageText) => {
    // Don't analyze if message is too short or we're already analyzing
    if (messageText.length < 20 || analyzing) return;
    
    try {
      setAnalyzing(true);
      const analysis = await aiService.analyzeMessage(messageText);
      
      // Only show formatting suggestion if we got a formatted message
      if (analysis.formattedMessage && analysis.formattedMessage !== messageText) {
        setFormattedMessage(analysis.formattedMessage);
        setShowFormattingSuggestion(true);
      }
    } catch (err) {
      console.error("AI analysis failed:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const sendTypingIndicator = () => {
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Send typing indicator
    webSocketService.sendMessage({
      type: 'typing',
      data: {
        senderId: user?.id,
        receiverId: activeChat.id
      }
    });
    
    // Set timeout to clear typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      // Typing stopped
    }, 1000);
  };

  const sendMessage = async () => {
    if (newMessage.trim() === "" || !activeChat || !activeChat.id) return;

    try {
      // Send message to the active chat user
      const receiverId = activeChat.id;
      
      // Debug logging
      console.log('Sending message:', { 
        currentUser: user?.id, 
        receiverId,
        activeChat
      });
      
      const res = await messageService.sendMessage(receiverId, newMessage);
      setMessages((prev) => [...prev, res.data.message]);
      setNewMessage("");
      
      // Clear typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Hide formatting suggestion after sending
      setShowFormattingSuggestion(false);
    } catch (err) {
      setError("Failed to send message");
      console.error(err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    } else {
      sendTypingIndicator();
    }
  };

  const handleMessageChange = (e) => {
    setNewMessage(e.target.value);
    sendTypingIndicator();
    
    // Trigger AI analysis for longer messages
    if (e.target.value.length > 20) {
      analyzeMessageWithAI(e.target.value);
    } else {
      setShowFormattingSuggestion(false);
    }
  };

  const useFormattedMessage = () => {
    setNewMessage(formattedMessage);
    setShowFormattingSuggestion(false);
  };

  // Show error if activeChat is missing
  if (!activeChat || !activeChat.id) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">Chat Error</h2>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
            <div className="text-red-500 text-center py-4">
              Unable to start chat: Missing chat session.<br/>
              Active Chat: {activeChat ? JSON.stringify(activeChat) : 'undefined'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Chat with {activeChat.name || activeChat.id}</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="text-red-500 text-center py-4">
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-gray-500 text-center py-4">No messages yet. Start a conversation!</div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className={`flex ${msg.senderId._id === user?.id ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-4 py-2 rounded-lg max-w-xs break-words ${
                    msg.senderId._id === user?.id 
                      ? "bg-blue-600 text-white" 
                      : "bg-gray-200 text-gray-800"
                  }`}
                >
                  <div className="text-sm">{msg.messageText}</div>
                  {msg.summary && (
                    <div className="text-xs mt-1 italic opacity-80">
                      Summary: {msg.summary}
                    </div>
                  )}
                  <div className="text-xs mt-1 opacity-70">
                    {new Date(msg.timestamp).toLocaleTimeString([], { 
                      hour: "2-digit", 
                      minute: "2-digit" 
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          {otherUserTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* AI Formatting Suggestion */}
        {showFormattingSuggestion && (
          <div className="px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg mx-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800">AI Suggested Formatting</p>
                <p className="text-xs text-yellow-700 mt-1">Would you like to use our professionally formatted version?</p>
              </div>
              <div className="flex gap-2 ml-2">
                <button
                  onClick={useFormattedMessage}
                  className="text-xs bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded"
                >
                  Use
                </button>
                <button
                  onClick={() => setShowFormattingSuggestion(false)}
                  className="text-xs bg-gray-300 hover:bg-gray-400 text-gray-700 px-2 py-1 rounded"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="px-4 text-sm text-gray-500">
            Typing...
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t">
          <div className="flex">
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={newMessage}
              onChange={handleMessageChange}
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || newMessage.trim() === ""}
              className="bg-blue-600 text-white px-6 py-2 rounded-r-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleAwareChatBox;