import React, { useState, useEffect, useRef } from "react";
import messageService from "../../services/messageService";
import webSocketService from "../../services/webSocketService";
import aiService from "../../services/aiService";
import { useAuth } from '../../context/AuthContext';

const ChatBox = ({ currentUserId, otherUserId, otherUserName, onClose }) => {
  const { user } = useAuth(); // Get current user from auth context
  
  // Debug logging for user IDs
  useEffect(() => {
    console.log('ChatBox mounted with props:', { currentUserId, otherUserId, otherUserName });
    console.log('Current user from context:', user);
  }, [currentUserId, otherUserId, otherUserName, user]);
  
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
    console.log('ChatBox props:', { currentUserId, otherUserId, otherUserName });
    if (!currentUserId || !otherUserId) {
      console.error('Missing required IDs for ChatBox');
      setError("Invalid user identifiers");
    }
  }, [currentUserId, otherUserId, otherUserName]);

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    fetchMessages();
    
    // Join chat room
    webSocketService.sendMessage({
      type: 'join_chat',
      userId: currentUserId,
      otherUserId: otherUserId
    });

    // Handle WebSocket messages
    const handleNewMessage = (data) => {
      if (data.type === 'new_message' && data.data) {
        // Check if this message is part of our conversation
        const message = data.data;
        if ((message.senderId._id === currentUserId && message.receiverId._id === otherUserId) ||
            (message.senderId._id === otherUserId && message.receiverId._id === currentUserId)) {
          setMessages(prev => [...prev, message]);
        }
      } else if (data.type === 'typing') {
        const typingData = data.data;
        if (typingData.senderId === otherUserId) {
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
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    // Validate IDs before making request
    if (!currentUserId || !otherUserId) {
      console.error('Cannot fetch messages: missing IDs');
      setError("Cannot load messages: invalid user identifiers");
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching conversation with params:', { 
        currentUserId, 
        otherUserId, 
        currentUser: user?.id
      });
      
      const res = await messageService.getConversation(otherUserId);
      setMessages(res.data.messages);
    } catch (err) {
      setError("Failed to load messages");
      console.error("Get conversation error:", err);
      // Log more detailed error information
      console.error("Error name:", err.name);
      console.error("Error message:", err.message);
      console.error("Stack trace:", err.stack);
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
        senderId: currentUserId,
        receiverId: otherUserId
      }
    });
    
    // Set timeout to clear typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      // Typing stopped
    }, 1000);
  };

  const sendMessage = async () => {
    if (newMessage.trim() === "") return;

    try {
      // Use otherUserId as receiver
      const receiverId = otherUserId;
      
      // Debug logging
      console.log('Sending message:', { 
        currentUser: currentUserId, 
        receiverId,
        message: newMessage
      });
      
      const res = await messageService.sendMessage(receiverId, newMessage);
      
      // Handle flagged messages
      if (res.flagged) {
        // Add system message to chat
        const systemMessage = {
          _id: Date.now().toString(),
          senderId: { _id: 'system' },
          messageText: res.systemMessage,
          timestamp: new Date().toISOString()
        };
        setMessages((prev) => [...prev, systemMessage]);
      } else if (res.data && res.data.message) {
        // Add normal message to chat
        setMessages((prev) => [...prev, res.data.message]);
      }
      
      setNewMessage("");
      
      // Clear typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Hide formatting suggestion after sending
      setShowFormattingSuggestion(false);
    } catch (err) {
      // Show more specific error messages
      if (err.message && err.message.includes('blocked')) {
        setError(`⚠ AI blocked this message: ${err.message}`);
      } else if (err.message && err.message.includes('spam')) {
        setError(`⚠ AI blocked this message: ${err.message}`);
      } else {
        setError("Failed to send message. Please try again.");
      }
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

  // Show error if IDs are missing
  if (!currentUserId || !otherUserId) {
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
              Unable to start chat: Missing user identifiers.<br/>
              Current User ID: {currentUserId || 'undefined'}<br/>
              Other User ID: {otherUserId || 'undefined'}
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
          <h2 className="text-lg font-semibold">Chat with {otherUserName}</h2>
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
            messages.map((msg) => {
              // Check if this is a system message
              const isSystemMessage = msg.senderId._id === 'system' || msg.senderId === 'system';
              
              if (isSystemMessage) {
                // Display system message
                return (
                  <div key={msg._id} className="flex justify-center">
                    <div className="px-4 py-2 rounded-lg max-w-xs break-words bg-yellow-100 text-yellow-800 border border-yellow-300">
                      <div className="text-sm font-medium">⚠ System Message</div>
                      <div className="text-sm">{msg.messageText}</div>
                      <div className="text-xs mt-1 opacity-70">
                        {new Date(msg.timestamp).toLocaleTimeString([], { 
                          hour: "2-digit", 
                          minute: "2-digit" 
                        })}
                      </div>
                    </div>
                  </div>
                );
              }
              
              // Display regular message
              return (
                <div
                  key={msg._id}
                  className={`flex ${msg.senderId._id === currentUserId ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-4 py-2 rounded-lg max-w-xs break-words ${
                      msg.senderId._id === currentUserId 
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
              );
            })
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

export default ChatBox;