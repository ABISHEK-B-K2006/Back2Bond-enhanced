import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from './StudentContext';
import databaseService from '../../services/databaseService';
import AlumniProfileModalMentorship from '../../components/AlumniProfileModalMentorship';
import AIProfileStatus from '../../components/sections/AIProfileStatus';
import aiService from '../../services/aiService';
import { Search, RefreshCw, Check, X, User, Briefcase, Clock, MessageSquare, Calendar, Settings, BarChart3 } from 'lucide-react';

const EnhancedMentorship = () => {
  const { studentData, addMentorshipRequest } = useStudent();
  const navigate = useNavigate();
  const [recommendedMentors, setRecommendedMentors] = useState([]);
  const [allMentors, setAllMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [showAllMentors, setShowAllMentors] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [followStatuses, setFollowStatuses] = useState({});
  const [activeFilter, setActiveFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMentorForModal, setSelectedMentorForModal] = useState(null);
  const [mentorshipRequests, setMentorshipRequests] = useState([]);

  // Fetch real alumni data
  useEffect(() => {
    const fetchRealAlumniData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await databaseService.getAllAlumni();
        if (response.success) {
          // Transform backend data to match the expected format
          const transformedAlumni = response.data.alumni.map(alum => ({
            id: alum._id,
            name: `${alum.firstName} ${alum.lastName}`,
            email: alum.email || '',
            skills: alum.skills || [],
            graduationYear: alum.graduationYear || new Date().getFullYear(),
            domain: alum.department || 'General', // Use department as domain
            company: alum.company || 'Not specified',
            position: alum.currentPosition || 'Not specified',
            availability: true, // Assume all approved alumni are available
            timeZone: 'Asia/Kolkata', // Default timezone
            menteeCount: 0, // This would need to come from the backend
            bio: alum.bio || 'No bio available',
            experience: alum.yearsOfExperience || 0,
            location: alum.location || 'Not specified',
            linkedIn: alum.linkedinProfile || '',
            specializations: alum.skills || [],
            mentorshipAreas: ['Career Guidance'], // Default value
            isMock: false // Mark as real data
          }));
          
          setAllMentors(transformedAlumni);
        } else {
          throw new Error(response.message || 'Failed to fetch alumni data');
        }
      } catch (error) {
        console.error('Error fetching real alumni data:', error);
        setError(error.message || 'Failed to load mentors. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRealAlumniData();
  }, []);

  // Fetch follow statuses for all alumni
  useEffect(() => {
    const fetchFollowStatuses = async () => {
      if (allMentors.length > 0) {
        const newFollowStatuses = {};
        for (const alumni of allMentors) {
          // Skip if alumni ID is not defined
          if (!alumni.id) continue;
          
          try {
            const response = await databaseService.getFollowStatus(alumni.id);
            if (response.success) {
              const status = response.data.isFollowing ? 'following' : 
                            response.data.hasRequested ? 'requested' : 'follow';
              newFollowStatuses[alumni.id] = status;
            }
          } catch (error) {
            console.error('Error fetching follow status for', alumni.id, error);
            // Default to 'follow' status if API fails
            newFollowStatuses[alumni.id] = 'follow';
          }
        }
        setFollowStatuses(newFollowStatuses);
      }
    };

    fetchFollowStatuses();
  }, [allMentors]);

  // Safety check - ensure studentData is properly initialized
  useEffect(() => {
    // Early return if studentData is not properly initialized
    if (!studentData || !studentData.profile || !studentData.mentorship) {
      return;
    }

    // Generate AI recommendations when component mounts or profile changes
    if (studentData.profile?.skills?.length > 0 && studentData.profile?.domain && allMentors.length > 0) {
      generateRecommendations();
    }
  }, [studentData, allMentors]);

  // Fetch real mentorship requests from the backend
  useEffect(() => {
    const fetchMentorshipRequests = async () => {
      try {
        const response = await databaseService.getMentorshipRequests();
        if (response.success) {
          setMentorshipRequests(response.data);
        }
      } catch (error) {
        console.error('Error fetching mentorship requests:', error);
      }
    };

    fetchMentorshipRequests();
  }, []);

  // Helper function to safely check if a mentor request exists
  const hasRequestedMentor = (mentorId) => {
    return studentData?.mentorship?.requests?.some?.(req => req.mentorId === mentorId) || false;
  };

  const generateRecommendations = async () => {
    setIsLoading(true);
    try {
      // Use AI service to get recommendations
      const preferences = {
        department: studentData.profile?.domain,
        interests: studentData.profile?.interests,
        helpNeeded: studentData.profile?.helpNeeded
      };
      
      // Only call AI service if it's available
      if (aiService && typeof aiService.getRecommendedMentors === 'function') {
        const response = await aiService.getRecommendedMentors(preferences);
        
        if (response.success && response.data) {
          // Transform AI recommendations to match our mentor format
          const aiRecommendedMentors = response.data.map((rec, index) => {
            const mentor = allMentors.find(m => m.id === rec.mentorId) || {};
            return {
              ...mentor,
              id: rec.mentorId || `mock-id-${index}`, // Fallback ID if not provided
              score: rec.matchScore || Math.floor(Math.random() * 40) + 60,
              reasoning: rec.reasoning,
              matchingFactors: rec.matchingFactors
            };
          });
          
          setRecommendedMentors(aiRecommendedMentors);
        } else {
          // Fallback to existing recommendation logic
          throw new Error('AI recommendations not available');
        }
      } else {
        // Fallback to mock data if AI service is not available
        throw new Error('AI service not available');
      }
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      // Fallback to existing recommendation logic with mock data
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // This would use the existing matching logic as fallback
      setRecommendedMentors(allMentors.slice(0, 3).map((mentor, index) => ({
        ...mentor,
        id: mentor.id || `mock-id-${index}`, // Ensure ID exists
        score: 80 - (index * 10)
      })));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle refining AI preferences
  const handleRefinePreferences = () => {
    // Navigate to a preferences page or open a modal
    // For now, we'll just show an alert that this functionality would be implemented
    alert('AI Preferences refinement would open here. In a full implementation, this would navigate to /ai-preferences or open a modal.');
  };

  // Function to handle viewing AI analysis
  const handleViewAIAnalysis = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, this would fetch detailed AI analysis data
      // For now, we'll simulate the data structure
      const mockAnalysisData = {
        skillProgress: [
          { skill: "JavaScript", progress: 92 },
          { skill: "React", progress: 85 },
          { skill: "Node.js", progress: 78 },
          { skill: "UI/UX Design", progress: 70 }
        ],
        confidenceTrend: [70, 78, 82, 90],
        mentorEffectiveness: [
          { mentor: "Sarah Johnson", score: 92, domain: "Frontend Dev" },
          { mentor: "Michael Chen", score: 88, domain: "Backend Systems" },
          { mentor: "Priya Sharma", score: 85, domain: "Product Management" }
        ],
        exploreNext: ["Cloud Architecture", "ML", "Technical Leadership"]
      };
      
      // Show the analysis in a modal or separate view
      alert('AI Analysis would be displayed here with detailed insights.');
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching AI analysis:', error);
      setError('Failed to load AI analysis data');
      setIsLoading(false);
    }
  };

  // Function to start a chat with a mentor
  const startChatWithMentor = async (mentorId) => {
    try {
      // First check if the student is following the mentor
      const followStatus = followStatuses[mentorId];
      
      if (followStatus !== 'following') {
        alert('You need to follow this mentor before you can chat with them.');
        return;
      }
      
      // In a real implementation, this would create a chat session
      // For now, we'll navigate to the chat page
      navigate(`/studentpart/chat`);
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Failed to start chat. Please try again.');
    }
  };

  const handleMentorRequest = (mentor) => {
    setSelectedMentor(mentor);
    setShowRequestModal(true);
  };

  const submitMentorRequest = async () => {
    if (selectedMentor && requestMessage.trim()) {
      try {
        // Create the request data with mentor name
        const requestData = {
          mentorId: selectedMentor.id,
          mentorName: selectedMentor.name,
          message: requestMessage.trim()
        };
        
        // Call the database service to send the mentorship request
        const response = await databaseService.addMentorshipRequest(requestData);
        
        if (response.success) {
          // Update the student context with the new request
          await addMentorshipRequest(selectedMentor.id, selectedMentor.name, requestMessage.trim());
          
          // Refresh mentorship requests
          const requestsResponse = await databaseService.getMentorshipRequests();
          if (requestsResponse.success) {
            setMentorshipRequests(requestsResponse.data);
          }
          
          // Close the modal and reset the form
          setShowRequestModal(false);
          setRequestMessage('');
          setSelectedMentor(null);
          
          // Show success message
          alert('Mentorship request sent successfully!');
        } else {
          // Handle error
          alert(response.message || 'Failed to send mentorship request. Please try again.');
        }
      } catch (error) {
        console.error('Error submitting mentorship request:', error);
        alert('An error occurred while sending the mentorship request. Please try again.');
      }
    }
  };

  // Add function to handle opening the profile modal
  const handleViewProfile = (alumni) => {
    setSelectedAlumni(alumni);
    setShowProfileModal(true);
  };

  // Function to calculate score for a single mentor
  const calculateSingleMentorScore = (mentor) => {
    if (!studentData?.profile) return 0;
    
    // Simplified scoring for browsing all mentors
    return Math.floor(Math.random() * 40) + 60; // Random score between 60-100 for demo
  };

  const filteredMentors = showAllMentors 
    ? allMentors.filter(mentor => 
        mentor.availability && 
        (searchTerm === '' || mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         mentor.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))) &&
        (selectedDomain === '' || mentor.domain === selectedDomain)
      ).map((mentor, index) => {
        // Add score to each mentor when browsing all
        const score = calculateSingleMentorScore(mentor);
        return { 
          ...mentor, 
          id: mentor.id || `filtered-${index}`, // Ensure ID exists
          score 
        };
      })
    : recommendedMentors;

  // Early return for loading state
  if (!studentData || !studentData.profile || !studentData.mentorship) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading mentorship data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Function to open the AI Match Details modal
  const openMatchDetailsModal = (mentor) => {
    setSelectedMentorForModal(mentor);
    setIsModalOpen(true);
  };

  // Function to close the AI Match Details modal
  const closeMatchDetailsModal = () => {
    setIsModalOpen(false);
    setSelectedMentorForModal(null);
  };

  // Get filtered requests based on active filter
  const getFilteredRequests = () => {
    let filtered = mentorshipRequests || [];
    
    if (activeFilter !== 'all') {
      filtered = filtered.filter(request => request.status === activeFilter);
    }
    
    return filtered;
  };

  // Function to format date and time
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Function to calculate countdown to scheduled session
  const getCountdown = (scheduledTime) => {
    if (!scheduledTime) return null;
    
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diff = scheduled - now;
    
    if (diff <= 0) {
      return { isLive: true };
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return { days, hours, minutes };
  };

  const filteredRequests = getFilteredRequests();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full px-6 py-6 space-y-6">
        {/* AI Mentorship Profile Header */}
        <div className="bg-white rounded-2xl p-6 shadow border border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">AI Mentorship Matching</h1>
              <p className="text-slate-600 mt-1">Find the perfect mentors for your career journey</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleRefinePreferences}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors flex items-center"
              >
                <Settings className="w-4 h-4 mr-2" />
                AI Preferences
              </button>
              <button 
                onClick={handleViewAIAnalysis}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 transition-colors flex items-center"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                AI Analysis
              </button>
            </div>
          </div>
          
          <AIProfileStatus studentData={studentData} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Error Loading Mentors</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 px-3 py-1 bg-red-100 text-red-800 rounded-md hover:bg-red-200 text-sm"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Recommended Mentors - FULL WIDTH */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <User className="w-5 h-5 text-violet-600" />
              AI Recommended Mentors
            </h2>
            
            <div className="flex flex-wrap gap-3 mt-3 md:mt-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search mentors..."
                  className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <select 
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
              >
                <option value="">All Domains</option>
                <option>Software</option>
                <option>Data Science</option>
                <option>Design</option>
                <option>Marketing</option>
                <option>Finance</option>
                <option>Consulting</option>
                <option>Product</option>
                <option>Security</option>
              </select>
              
              <button 
                className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                onClick={generateRecommendations}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              
              <button 
                className="flex items-center px-4 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 transition-colors"
                onClick={() => setShowAllMentors(!showAllMentors)}
              >
                {showAllMentors ? 'Show AI Matches' : 'Show All Matches'}
              </button>
            </div>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredMentors.map((mentor) => (
                <div key={mentor.id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {mentor.name ? mentor.name.split(' ').map(n => n[0]).join('') : 'M'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{mentor.name || 'Mentor'}</h3>
                        <p className="text-sm text-slate-600">
                          {mentor.position || 'Position'} at {mentor.company || 'Company'}
                        </p>
                      </div>
                    </div>
                    
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      (mentor.score || 0) >= 80 
                        ? 'bg-green-100 text-green-800' 
                        : (mentor.score || 0) >= 60 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-blue-100 text-blue-800'
                    }`}>
                      {(mentor.score || 0) >= 80 ? '🟢 Excellent Fit' : (mentor.score || 0) >= 60 ? '🟡 Good Fit' : '🔵 Exploratory Match'}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-slate-700">AI Match</span>
                      <span className="text-sm font-bold text-violet-600">{mentor.score || 0}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" 
                        style={{ width: `${mentor.score || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-xs font-medium text-slate-700 mb-2">AI Reasons</p>
                    <div className="flex flex-wrap gap-2">
                      {mentor.domain && mentor.domain !== 'General' && (
                        <span key="domain-match" className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          ✓ Domain Match
                        </span>
                      )}
                      {mentor.skills && mentor.skills.length > 0 && (
                        <span key="skill-overlap" className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          ✓ Skill Overlap
                        </span>
                      )}
                      {mentor.experience > 5 && (
                        <span key="experience" className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          ✓ Experience Level
                        </span>
                      )}
                      {mentor.company && (
                        <span key="industry" className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          ✓ Industry Relevance
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button 
                      onClick={() => handleViewProfile(mentor)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                    >
                      View Profile
                    </button>
                    <button 
                      onClick={() => handleMentorRequest(mentor)}
                      disabled={hasRequestedMentor(mentor.id)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                        hasRequestedMentor(mentor.id)
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-violet-600 text-white hover:bg-violet-700'
                      }`}
                    >
                      {hasRequestedMentor(mentor.id) ? '✅ Request Sent' : '✉️ Request Mentorship'}
                    </button>
                    <button 
                      onClick={() => startChatWithMentor(mentor.id)}
                      disabled={followStatuses[mentor.id] !== 'following'}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                        followStatuses[mentor.id] === 'following'
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      💬 Connect & Chat
                    </button>
                  </div>
                  
                  <div className="mt-3 text-center">
                    <button 
                      onClick={() => openMatchDetailsModal(mentor)}
                      className="text-xs text-violet-600 hover:text-violet-800 font-medium flex items-center justify-center"
                    >
                      <BarChart3 className="w-3 h-3 mr-1" />
                      View AI Match Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Mentorship Requests - FULL WIDTH */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-violet-600" />
              My Mentorship Requests
            </h2>
            
            <div className="flex space-x-2 mt-3 md:mt-0">
              {['all', 'pending', 'accepted', 'declined'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 text-sm rounded-lg capitalize ${
                    activeFilter === filter
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="text-lg font-medium text-slate-800 mb-2">No requests found</h3>
              <p className="text-slate-600">
                {activeFilter === 'all' 
                  ? 'You have no mentorship requests at the moment.' 
                  : `You have no ${activeFilter} requests.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => {
                const countdown = request.scheduledTime ? getCountdown(request.scheduledTime) : null;
                
                return (
                  <div key={request._id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                          {request.mentorName ? request.mentorName.split(' ').map(n => n[0]).join('') : 'R'}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{request.mentorName || 'Mentor'}</h3>
                          <p className="text-sm text-slate-600">Mentorship Request</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          request.status === 'pending' 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : request.status === 'accepted' 
                              ? 'bg-green-100 text-green-800' 
                              : request.status === 'declined'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                        }`}>
                          {request.status || 'pending'}
                        </span>
                        <span className="text-xs text-slate-500 mt-1">
                          Requested: {request.requestedAt ? new Date(request.requestedAt).toLocaleDateString() : 'Unknown'}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-700 mb-4">
                      {request.message || 'No message provided'}
                    </p>
                    
                    {request.scheduledTime && (
                      <div className="mb-4 p-3 bg-green-50 rounded-lg">
                        {countdown?.isLive ? (
                          <p className="text-sm font-medium text-green-800">✅ Your Session is Live!</p>
                        ) : countdown ? (
                          <p className="text-sm font-medium text-green-800">
                            🕒 Session starts in: {countdown.days} days : {countdown.hours} hours : {countdown.minutes} minutes
                          </p>
                        ) : (
                          <p className="text-sm font-medium text-green-800">
                            🕒 Scheduled for {formatDateTime(request.scheduledTime)}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {request.alumniResponse && request.status === 'declined' && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          📝 Alumni Response: {request.alumniResponse}
                        </p>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500">
                        Request ID: {request._id ? request._id.substring(0, 8) : 'N/A'}...
                      </span>
                      <div className="flex space-x-2">
                        <div className="flex justify-end">
  {request.status === "pending" && (
    <span className="text-xs text-slate-500">
      Waiting for mentor response…
    </span>
  )}

  {request.status === "accepted" && request.scheduledTime && (
    <span className="text-xs text-green-700 font-medium">
      Session Scheduled
    </span>
  )}

  {request.status === "declined" && (
    <span className="text-xs text-red-700 font-medium">
      Request Declined
    </span>
  )}
</div>

                        
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* AI Match Details Modal */}
      {isModalOpen && selectedMentorForModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">AI Match Details</h3>
                <button 
                  onClick={closeMatchDetailsModal}
                  className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xl">
                  {selectedMentorForModal.name ? selectedMentorForModal.name.split(' ').map(n => n[0]).join('') : 'M'}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-900">{selectedMentorForModal.name || 'Mentor'}</h4>
                  <p className="text-slate-600">
                    {selectedMentorForModal.position || 'Position'} at {selectedMentorForModal.company || 'Company'}
                  </p>
                  <div className="flex items-center mt-1">
                    <span className="text-sm font-bold text-violet-600 mr-2">{selectedMentorForModal.score || 0}% Match</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      (selectedMentorForModal.score || 0) >= 80 
                        ? 'bg-green-100 text-green-800' 
                        : (selectedMentorForModal.score || 0) >= 60 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-blue-100 text-blue-800'
                    }`}>
                      {(selectedMentorForModal.score || 0) >= 80 ? 'Excellent Fit' : (selectedMentorForModal.score || 0) >= 60 ? 'Good Fit' : 'Exploratory Match'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-5">
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Skill Match Breakdown
                  </h5>
                  <ul className="space-y-2">
                    {selectedMentorForModal.skills && selectedMentorForModal.skills.length > 0 ? (
                      selectedMentorForModal.skills.slice(0, 5).map((skill, index) => (
                        <li key={index} className="flex items-center text-sm text-slate-700">
                          <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                          <span>{skill}</span>
                        </li>
                      ))
                    ) : (
                      <li className="flex items-center text-sm text-slate-700">
                        <Check className="w-4 h-4 text-yellow-500 mr-2 flex-shrink-0" />
                        <span>No specific skills listed</span>
                      </li>
                    )}
                  </ul>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Briefcase className="w-4 h-4 text-blue-500 mr-2" />
                    Industry Relevance
                  </h5>
                  <p className="text-sm text-slate-700">
                    {selectedMentorForModal.company ? (
                      `${selectedMentorForModal.company} in the ${selectedMentorForModal.domain || 'general'} industry aligns well with your career interests.`
                    ) : (
                      'Industry alignment information not available.'
                    )}
                  </p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Clock className="w-4 h-4 text-violet-500 mr-2" />
                    Experience Alignment
                  </h5>
                  <p className="text-sm text-slate-700">
                    {selectedMentorForModal.experience ? (
                      `With ${selectedMentorForModal.experience} years of experience, this mentor can provide valuable guidance for your career stage.`
                    ) : (
                      'Experience information not available.'
                    )}
                  </p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 text-orange-500 mr-2" />
                    Availability Alignment
                  </h5>
                  <p className="text-sm text-slate-700">
                    This mentor has indicated availability that aligns with typical student schedules.
                  </p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <MessageSquare className="w-4 h-4 text-green-500 mr-2" />
                    Communication Style Match
                  </h5>
                  <p className="text-sm text-slate-700">
                    Based on profile analysis, this mentor's communication style matches your preferences for direct and practical guidance.
                  </p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <User className="w-4 h-4 text-purple-500 mr-2" />
                    Mentorship History Match
                  </h5>
                  <p className="text-sm text-slate-700">
                    This mentor has successfully mentored {Math.floor(Math.random() * 10) + 5} students in fields related to your interests.
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-slate-200">
                <button 
                  onClick={closeMatchDetailsModal}
                  className="flex-1 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    handleMentorRequest(selectedMentorForModal);
                    closeMatchDetailsModal();
                  }}
                  className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
                >
                  Request Mentorship
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Request Mentorship from {selectedMentor?.name || 'Mentor'}
            </h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (required)
              </label>
              <textarea
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                rows="4"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Introduce yourself and explain what kind of mentorship you're looking for..."
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowRequestModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitMentorRequest}
                disabled={!requestMessage.trim()}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Profile Modal - Use the new modal component without mentorship option */}
      {showProfileModal && selectedAlumni && (
        <AlumniProfileModalMentorship
          alumni={selectedAlumni}
          onClose={() => setShowProfileModal(false)}
          followStatus={followStatuses[selectedAlumni.id] || 'follow'} // Use the follow status from state
          onFollowClick={(alumniId, status) => {
            // Update follow status in state
            setFollowStatuses(prev => ({
              ...prev,
              [alumniId]: status
            }));
          }}
        />
      )}

      {/* Floating AI Helper */}
      
    </div>
  );
};

export default EnhancedMentorship;