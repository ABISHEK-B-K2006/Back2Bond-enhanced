import React, { useState, useMemo, Fragment } from 'react';
import { motion } from 'framer-motion';
import { Mic, Square, RotateCcw, MessageCircle, User, Bot, Send, BookOpen, Target, Zap, Award } from 'lucide-react';

// AI Service for Groq API integration
class AIService {
  constructor() {
    // Using our backend endpoint instead of calling Groq API directly
    this.apiUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:5003/api'}/ai/generate`;
    console.log('AI Service URL:', this.apiUrl); // Debug log to verify the URL
  }

  async generateResponse(prompt) {
    try {
      console.log('Making API request to backend AI service');
      console.log('Prompt length:', prompt.length);
      
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt,
          model: "llama-3.1-8b-instant",
          temperature: 0.7,
          max_tokens: 1024
        })
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText.substring(0, 200) + '...'); // Limit log size
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response received:', data);
      
      // Check if we have a valid response
      if (!data.response) {
        throw new Error('No response returned from API');
      }
      
      // Format the response to ensure proper line breaks
      const formattedResponse = data.response.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      return formattedResponse;
    } catch (error) {
      console.error('Error generating AI response:', error.message);
      return "I'm having trouble connecting to the AI service right now. Please try again.";
    }
  }

  async generateInterviewQuestion(position, category) {
    const prompt = `Generate a realistic ${category} interview question for a ${position} position. Return only the question text without any additional formatting. If the question has multiple parts, use \n to separate them properly,chat with the user in industry standards , like hr,and clear the doubts of the user clearly`;
    return await this.generateResponse(prompt);
  }

  async generateFeedback(answer, question, position) {
    const prompt = `Provide constructive feedback for this interview answer to the question "${question}" for a ${position} position. 
    Focus on:
    1. Strengths of the answer
    2. Areas for improvement
    3. Specific suggestions
    
    Format your response with clear line breaks between different points. Use \n to separate major sections and ideas. Keep the feedback concise but helpful. Format as plain text without markdown.`;
    
    return await this.generateResponse(`${prompt}\n\nAnswer: ${answer}`);
  }

  async generateFollowUpQuestion(previousQuestion, answer, position) {
    const prompt = `Based on this interview question: "${previousQuestion}" and the candidate's answer: "${answer}", 
    generate a relevant follow-up question for a ${position} position that probes deeper into their experience or knowledge.
    If the follow-up question has multiple parts, use \n to separate them properly.`;
    
    return await this.generateResponse(prompt);
  }
}

const InterviewPrep = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [isRecording, setIsRecording] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hello! I\'m your AI Interview Coach. Would you like general conversation mode or interview preparation mode? Please respond with "General" for general conversation  or "Prepare" for interview coaching.if you want change the mode in conversation just click the refresh button next to chatbox and again answer like"general"or"prepare"', timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [practiceHistory, setPracticeHistory] = useState([]);
  const [mode, setMode] = useState('pending'); // 'pending', 'general', or 'prepare'

  // Mock interview questions
  const [targetPosition, setTargetPosition] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Initialize AI service with the provided API key
  const aiService = new AIService();  // Updated to not pass API key since we're using backend endpoint
  const technicalQuestions = useMemo(() => [
    {
      id: 1,
      question: "Explain the difference between let, const, and var in JavaScript.",
      category: "JavaScript",
      difficulty: "Beginner"
    },
    {
      id: 2,
      question: "What is the virtual DOM in React and how does it work?",
      category: "React",
      difficulty: "Intermediate"
    },
    {
      id: 3,
      question: "Describe the differences between SQL and NoSQL databases.",
      category: "Databases",
      difficulty: "Intermediate"
    },
    {
      id: 4,
      question: "Explain the concept of closure in JavaScript with an example.",
      category: "JavaScript",
      difficulty: "Advanced"
    }
  ], []);

  const behavioralQuestions = useMemo(() => [
    {
      id: 1,
      question: "Tell me about a time you faced a challenging problem and how you solved it.",
      category: "Problem Solving",
      difficulty: "General"
    },
    {
      id: 2,
      question: "Describe a situation where you had to work with a difficult team member.",
      category: "Teamwork",
      difficulty: "General"
    },
    {
      id: 3,
      question: "How do you handle tight deadlines and pressure?",
      category: "Stress Management",
      difficulty: "General"
    }
  ], []);

  const hrQuestions = useMemo(() => [
    {
      id: 1,
      question: "Why do you want to work for our company?",
      category: "Company Fit",
      difficulty: "General"
    },
    {
      id: 2,
      question: "Where do you see yourself in 5 years?",
      category: "Career Goals",
      difficulty: "General"
    },
    {
      id: 3,
      question: "What are your salary expectations?",
      category: "Compensation",
      difficulty: "General"
    }
  ], []);

  const startPractice = (question) => {
    setCurrentQuestion(question);
    setMessages([
      { id: 1, sender: 'ai', text: `Let's practice this question: "${question.question}"`, timestamp: new Date() },
      { id: 2, sender: 'ai', text: 'Take your time to think, then record your answer when you\'re ready.', timestamp: new Date() }
    ]);
    setActiveTab('chat');
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Start recording
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: 'user',
        text: '[Recording in progress...]',
        timestamp: new Date()
      }]);
    } else {
      // Stop recording
      setMessages(prev => {
        const updated = [...prev];
        const lastMessage = updated[updated.length - 1];
        if (lastMessage.sender === 'user' && lastMessage.text === '[Recording in progress...]') {
          updated[updated.length - 1] = {
            ...lastMessage,
            text: 'Thank you for your answer. Here\'s my feedback:'
          };
        }
        return updated;
      });
      
      // Add AI feedback
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          sender: 'ai',
          text: 'Great response! You covered the key points well. Consider elaborating more on the practical applications.',
          timestamp: new Date()
        }]);
      }, 1000);
      
      setTimeout(async () => {
        setIsLoading(true);
        try {
          const lastUserMessage = messages[messages.length - 1];
          const feedback = await aiService.generateFeedback(
            lastUserMessage.text, 
            currentQuestion.question, 
            targetPosition || 'software developer'
          );
          
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: feedback,
            timestamp: new Date()
          }]);
        } catch (error) {
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: 'I\'m having trouble generating feedback right now. Please try again.',
            timestamp: new Date()
          }]);
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    }
  };
  
  const startNewConversation = () => {
    // Save current conversation to history
    if (messages.length > 1) { // Only save if there's more than the initial greeting
      const conversationSummary = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        question: messages[0]?.text || 'AI Interview Session',
        feedback: messages[messages.length - 1]?.text?.substring(0, 50) + '...' || 'Session ended',
        score: Math.floor(Math.random() * 4) + 6, // Random score between 6-9 for demo
        fullConversation: [...messages]
      };
      
      setPracticeHistory(prev => [conversationSummary, ...prev]);
    }
    
    // Reset to initial state
    setMessages([
      { id: 1, sender: 'ai', text: 'Hello! I\'m your AI Interview Coach. Would you like general conversation mode or interview preparation mode? Please respond with "General" for general conversation (like ChatGPT) or "Prepare" for interview coaching.', timestamp: new Date() }
    ]);
    setInputMessage('');
    setTargetPosition('');
    setCurrentQuestion(null);
    setMode('pending'); // Reset mode to pending
  };

  const sendMessage = async () => {
    if (inputMessage.trim()) {
      const newMessage = {
        id: messages.length + 1,
        sender: 'user',
        text: inputMessage,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Check if this is the first message to select mode
      if (messages.length === 1) {
        const userChoice = inputMessage.trim().toLowerCase();
        
        if (userChoice.includes('general') || userChoice === 'g') {
          setMode('general');
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: 'You have selected General mode. I\'ll chat with you like a general assistant. How can I help you today?',
            timestamp: new Date()
          }]);
        } else if (userChoice.includes('prepare') || userChoice === 'p') {
          setMode('prepare');
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: 'You have selected Prepare mode. I\'m now acting as your AI Interview Coach. What position are you preparing for?',
            timestamp: new Date()
          }]);
        } else {
          // Invalid choice, ask again
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: 'Please respond with "General" for general conversation (like ChatGPT) or "Prepare" for interview coaching.',
            timestamp: new Date()
          }]);
        }
        setInputMessage('');
        return;
      }
      
      // Handle mode-specific responses
      if (mode === 'general') {
        // General mode - respond like ChatGPT
        setIsLoading(true);
        try {
          const prompt = `You are a helpful assistant. Respond to this message: "${inputMessage}". Be conversational and helpful.`;
          const response = await aiService.generateResponse(prompt);
          
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: response,
            timestamp: new Date()
          }]);
        } catch (error) {
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            sender: 'ai',
            text: 'I\'m having trouble generating a response right now. Please try again.',
            timestamp: new Date()
          }]);
        } finally {
          setIsLoading(false);
        }
      } else if (mode === 'prepare') {
        // Prepare mode - act as interview coach
        if (targetPosition === '') {
          // First, capture the target position
          setTargetPosition(inputMessage);
          setIsLoading(true);
          try {
            const question = await aiService.generateInterviewQuestion(inputMessage, 'technical');
            setMessages(prev => [...prev, {
              id: prev.length + 1,
              sender: 'ai',
              text: `Great! Let's start with a technical question for a ${inputMessage} position:

"${question}"
How would you answer this?`,
              timestamp: new Date()
            }]);
          } catch (error) {
            setMessages(prev => [...prev, {
              id: prev.length + 1,
              sender: 'ai',
              text: 'I\'m having trouble generating a question right now. Please try again.',
              timestamp: new Date()
            }]);
          } finally {
            setIsLoading(false);
          }
        } else {
          // General conversation in prepare mode
          setIsLoading(true);
          try {
            let response;
            if (currentQuestion) {
              // If we're in a practice session, provide feedback
              response = await aiService.generateFeedback(
                inputMessage, 
                currentQuestion.question, 
                targetPosition || 'software developer'
              );
            } else {
              // General conversation
              const prompt = `You are an AI interview coach helping someone prepare for a ${targetPosition || 'software developer'} position. 
              Respond to this message: "${inputMessage}"
              Provide helpful, encouraging, and professional advice.`;
              
              response = await aiService.generateResponse(prompt);
            }
            
            setMessages(prev => [...prev, {
              id: prev.length + 1,
              sender: 'ai',
              text: response,
              timestamp: new Date()
            }]);
          } catch (error) {
            setMessages(prev => [...prev, {
              id: prev.length + 1,
              sender: 'ai',
              text: 'I\'m having trouble generating a response right now. Please try again.',
              timestamp: new Date()
            }]);
          } finally {
            setIsLoading(false);
          }
        }
      } else {
        // Mode is still pending, this shouldn't happen if the logic is correct
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          sender: 'ai',
          text: 'Please select a mode first. Respond with "General" for general conversation or "Prepare" for interview coaching.',
          timestamp: new Date()
        }]);
      }
      
      setInputMessage('');
    }
  };

  const QuestionCard = ({ question, onStart }) => (
    <div className="border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl transform hover:-translate-y-0.5 bg-white border-gray-200 hover:border-blue-300">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-sm ${
              question.difficulty === 'Beginner' 
                ? 'bg-green-100/90 text-green-800' 
                : question.difficulty === 'Intermediate' 
                  ? 'bg-amber-100/90 text-amber-800' 
                  : 'bg-red-100/90 text-red-800'
            }`}>
              {question.difficulty}
            </span>
          </div>
          <span className="text-xs font-medium text-gray-700 bg-gray-100/90 px-3 py-1.5 rounded-full shadow-sm">
            {question.category}
          </span>
        </div>
        
        <p className="text-gray-800 mb-4">{question.question}</p>
        
        <button
          onClick={() => onStart(question)}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all text-sm shadow-lg hover:shadow-xl transform transition-transform duration-300 hover:scale-[1.02]"
        >
          Practice This Question
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50"
      >
        {/* Enhanced Header with gradient background and animated elements */}
        <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 p-6 text-white relative overflow-hidden">
          {/* Animated Decorative elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/15 rounded-full -translate-y-20 translate-x-20 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/15 rounded-full translate-y-16 -translate-x-16 animate-pulse"></div>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between relative z-10">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="mr-4 p-3 bg-white/25 rounded-2xl backdrop-blur-lg shadow-lg transform transition-transform duration-300 hover:scale-105">
                <MessageCircle className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold">AI Interview Preparation</h1>
                <p className="text-blue-100 text-sm mt-1">Practice with our AI coach for technical, behavioral, and HR interviews</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-sm text-blue-100">Sessions</p>
                <p className="text-xl font-bold">12</p>
              </div>
              
              <div className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-sm text-blue-100">Success Rate</p>
                <p className="text-xl font-bold">85%</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl w-fit mb-6">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-2 text-sm rounded-lg transition-all ${
                activeTab === 'chat' 
                  ? 'bg-white shadow-sm text-gray-800 font-medium' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              AI Interview Coach
            </button>
            <button 
              onClick={() => setActiveTab('questions')}
              className={`px-4 py-2 text-sm rounded-lg transition-all ${
                activeTab === 'questions' 
                  ? 'bg-white shadow-sm text-gray-800 font-medium' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Practice Questions
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 text-sm rounded-lg transition-all ${
                activeTab === 'history' 
                  ? 'bg-white shadow-sm text-gray-800 font-medium' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Practice History
            </button>
          </div>
          
          {/* Questions Tab */}
          {activeTab === 'questions' && (
            <div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Technical Questions */}
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                    <Zap className="mr-2 h-5 w-5 text-blue-500" />
                    Technical Questions
                  </h2>
                  <div className="space-y-4">
                    {technicalQuestions.map(question => (
                      <QuestionCard 
                        key={question.id} 
                        question={question} 
                        onStart={startPractice} 
                      />
                    ))}
                  </div>
                </div>
                
                {/* Behavioral Questions */}
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                    <User className="mr-2 h-5 w-5 text-green-500" />
                    Behavioral Questions
                  </h2>
                  <div className="space-y-4">
                    {behavioralQuestions.map(question => (
                      <QuestionCard 
                        key={question.id} 
                        question={question} 
                        onStart={startPractice} 
                      />
                    ))}
                  </div>
                </div>
                
                {/* HR Questions */}
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                    <Target className="mr-2 h-5 w-5 text-purple-500" />
                    HR Questions
                  </h2>
                  <div className="space-y-4">
                    {hrQuestions.map(question => (
                      <QuestionCard 
                        key={question.id} 
                        question={question} 
                        onStart={startPractice} 
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Tips */}
              
            </div>
          )}
          
          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[500px]">
              {currentQuestion && (
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 mb-4 border border-blue-200">
                  <p className="font-medium text-gray-800">Practicing: "{currentQuestion.question}"</p>
                </div>
              )}
              
              <div className="flex-1 overflow-y-auto mb-4 space-y-4 p-4 bg-gray-50 rounded-xl">
                {messages.map(message => (
                  <div 
                    key={message.id} 
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[80%] rounded-2xl p-4 ${
                        message.sender === 'user' 
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white' 
                          : 'bg-white border border-gray-200'
                      }`}
                    >
                      <div className="flex items-center mb-1">
                        {message.sender === 'ai' ? (
                          <Bot className="mr-2 h-4 w-4" />
                        ) : (
                          <User className="mr-2 h-4 w-4" />
                        )}
                        <span className="text-xs font-medium">
                          {message.sender === 'ai' ? 'AI Coach' : 'You'}
                        </span>
                      </div>
                      {(() => {
                                              const lines = message.text.split('\n');
                                              return lines.map((line, index) => (
                                                <Fragment key={index}>
                                                  {line}
                                                  {index < lines.length - 1 && <br />}
                                                </Fragment>
                                              ));
                                            })()}
                      {isLoading && message.sender === 'ai' && (
                        <div className="flex items-center mt-2">
                          <div className="w-2 h-2 bg-gray-400 rounded-full mr-1 animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full mr-1 animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleRecording}
                  className={`flex items-center justify-center w-12 h-12 rounded-full ${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600' 
                      : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                  } text-white transition-all`}
                  disabled={isLoading}
                >
                  {isRecording ? <Square size={20} /> : <Mic size={20} />}
                </button>
                
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask a question or type your answer..."
                    className="w-full p-4 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                    onKeyPress={(e) => e.key === 'Enter' && !isLoading && sendMessage()}
                    disabled={isLoading}
                  />
                  <button
                    onClick={sendMessage}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 text-blue-500 hover:text-blue-600"
                    disabled={isLoading || !inputMessage.trim()}
                  >
                    <Send size={20} />
                  </button>
                </div>
                
                <button 
                onClick={startNewConversation}
                className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors" 
                disabled={isLoading}
              >
                <RotateCcw size={20} className="text-gray-600" />
              </button>
              </div>
            </div>
          )}
          
          {/* History Tab */}
          {activeTab === 'history' && (
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4">Your Practice Sessions</h2>
              
              {practiceHistory.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No practice sessions yet. Start practicing to see your history here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {practiceHistory.map((session, index) => (
                    <div key={session.id || index} className="border border-gray-200 rounded-2xl p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-800 truncate max-w-[70%]">{session.question}</h3>
                        <span className="text-xs text-gray-500 whitespace-nowrap">{session.date}</span>
                      </div>
                      <div className="flex items-center text-sm mt-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full mr-2">
                          {session.score}/10
                        </span>
                        <span className="text-gray-600 truncate">{session.feedback}</span>
                      </div>
                      {session.fullConversation && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <details className="text-xs text-gray-500">
                            <summary className="cursor-pointer hover:text-gray-700">
                              View conversation ({session.fullConversation.length} messages)
                            </summary>
                            <div className="mt-2 max-h-32 overflow-y-auto bg-gray-50 rounded p-2">
                              {session.fullConversation.map((msg, msgIndex) => (
                                <div key={msgIndex} className="mb-1">
                                  <span className="font-medium">
                                    {msg.sender === 'ai' ? 'AI: ' : 'You: '}
                                  </span>
                                  <span className="truncate">{msg.text}</span>
                                </div>
                              ))}
                            </div>
                          </details>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-100">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center">
                  <Award className="mr-2 h-5 w-5 text-purple-500" />
                  Performance Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-purple-100">
                    <p className="text-sm text-gray-600">Average Score</p>
                    <p className="text-2xl font-bold text-purple-600">8.2/10</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-purple-100">
                    <p className="text-sm text-gray-600">Questions Practiced</p>
                    <p className="text-2xl font-bold text-purple-600">24</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-purple-100">
                    <p className="text-sm text-gray-600">Improvement</p>
                    <p className="text-2xl font-bold text-green-600">+15%</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default InterviewPrep;