import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, RefreshCw, ChevronRight, Check, AlertTriangle, Minus, X, User, Briefcase, Clock, MessageSquare, Calendar } from 'lucide-react';

const AIMentorshipMatching = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [mentors, setMentors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock data for mentors
  useEffect(() => {
    const mockMentors = [
      {
        id: 1,
        name: "Sarah Johnson",
        title: "Senior Data Scientist at TechCorp",
        domain: "Data Science",
        fit: "Excellent Fit",
        aiMatch: 95,
        reasons: ["Expert in Machine Learning", "5+ years mentoring", "Available this week"],
        skills: ["Python", "TensorFlow", "Statistical Analysis"],
        experience: "10+ years in data science",
        availability: "Mon, Wed, Fri (10AM-2PM)",
        communicationStyle: "Direct and practical",
        history: "Successfully mentored 8 students"
      },
      {
        id: 2,
        name: "Michael Chen",
        title: "Engineering Manager at StartupXYZ",
        domain: "Software Engineering",
        fit: "Good Fit",
        aiMatch: 87,
        reasons: ["Specializes in backend systems", "Strong communicator", "Flexible schedule"],
        skills: ["Java", "System Design", "Cloud Architecture"],
        experience: "8 years in software engineering",
        availability: "Tue, Thu (2PM-6PM)",
        communicationStyle: "Patient and thorough",
        history: "Mentored 5 students last year"
      },
      {
        id: 3,
        name: "Priya Sharma",
        title: "Product Director at InnovateCo",
        domain: "Product Management",
        fit: "Excellent Fit",
        aiMatch: 92,
        reasons: ["Former engineer turned product lead", "Alumni network expert", "Available next week"],
        skills: ["Product Strategy", "Agile", "User Research"],
        experience: "12 years in product management",
        availability: "Mon-Fri (9AM-11AM)",
        communicationStyle: "Strategic and visionary",
        history: "Currently mentoring 3 students"
      }
    ];

    const mockRequests = [
      {
        id: 1,
        studentName: "Alex Johnson",
        studentMajor: "Computer Science",
        graduationYear: "2024",
        skills: ["Machine Learning", "Python", "Data Analysis"],
        purpose: "Guidance for Data Science internships",
        message: "Looking for advice on preparing for technical interviews and building a strong portfolio for data science roles.",
        preferredSlots: ["Mon 10:00-12:00", "Wed 14:00-16:00", "Fri 09:00-11:00"],
        status: "pending",
        aiRelevanceScore: 95,
        priority: "high",
        requestedAt: "2023-12-01T14:30:00Z"
      },
      {
        id: 2,
        studentName: "Maria Garcia",
        studentMajor: "Business Administration",
        graduationYear: "2025",
        skills: ["Market Research", "Financial Analysis", "Project Management"],
        purpose: "Entrepreneurship and startup advice",
        message: "Interested in starting a tech startup after graduation. Seeking guidance on business planning and funding options.",
        preferredSlots: ["Tue 11:00-13:00", "Thu 15:00-17:00"],
        status: "pending",
        aiRelevanceScore: 87,
        priority: "medium",
        requestedAt: "2023-11-28T09:15:00Z"
      },
      {
        id: 3,
        studentName: "David Kim",
        studentMajor: "Mechanical Engineering",
        graduationYear: "2024",
        skills: ["CAD Design", "Manufacturing", "Quality Control"],
        purpose: "Graduate school applications",
        message: "Seeking advice on selecting the right graduate programs and preparing strong applications for mechanical engineering.",
        preferredSlots: ["Mon 14:00-16:00", "Wed 10:00-12:00"],
        status: "accepted",
        aiRelevanceScore: 92,
        priority: "high",
        requestedAt: "2023-11-25T16:45:00Z"
      }
    ];

    setTimeout(() => {
      setMentors(mockMentors);
      setRequests(mockRequests);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'declined': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getRelevanceColor = (score) => {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 80) return 'bg-yellow-100 text-yellow-800';
    return 'bg-orange-100 text-orange-800';
  };

  const getFitColor = (fit) => {
    if (fit === "Excellent Fit") return 'bg-green-100 text-green-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getMatchIcon = (matchType) => {
    switch (matchType) {
      case 'strong': return <Check className="w-4 h-4 text-green-500" />;
      case 'moderate': return <Minus className="w-4 h-4 text-yellow-500" />;
      case 'weak': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <Check className="w-4 h-4 text-green-500" />;
    }
  };

  const openModal = (mentor) => {
    setSelectedMentor(mentor);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMentor(null);
  };

  const getFilteredRequests = () => {
    let filtered = requests;
    
    if (activeFilter !== 'all') {
      filtered = requests.filter(request => request.status === activeFilter);
    }
    
    return filtered;
  };

  const filteredRequests = getFilteredRequests();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full px-6 py-6 space-y-6">
        {/* AI Mentorship Profile Header */}
        <div className="bg-white rounded-2xl p-6 shadow border border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">AI Mentorship Matching</h1>
              <p className="text-slate-600 mt-1">Find the perfect mentors and manage your requests</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors flex items-center">
                <User className="w-4 h-4 mr-2" />
                AI Preferences
              </button>
            </div>
          </div>
          
          {/* Profile Completeness and Badges */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-700 text-sm font-medium">Profile Completeness</span>
              <span className="text-sm font-semibold text-violet-600">85%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-indigo-500" 
                style={{ width: '85%' }}
              ></div>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-800">
                AI
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Web Dev
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Open Source
              </span>
            </div>
          </div>
        </div>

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
              
              <select className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500">
                <option>All Domains</option>
                <option>Data Science</option>
                <option>Software Engineering</option>
                <option>Product Management</option>
              </select>
              
              <button className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
              
              <button className="flex items-center px-4 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 transition-colors">
                Show All Matches
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                      {mentor.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{mentor.name}</h3>
                      <p className="text-sm text-slate-600">{mentor.title}</p>
                    </div>
                  </div>
                  
                  <span className={`text-xs px-2 py-1 rounded-full ${getFitColor(mentor.fit)}`}>
                    {mentor.fit}
                  </span>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-700">AI Match</span>
                    <span className="text-sm font-bold text-violet-600">{mentor.aiMatch}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full">
                    <div 
                      className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" 
                      style={{ width: `${mentor.aiMatch}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-xs font-medium text-slate-700 mb-2">AI Reasons</p>
                  <div className="flex flex-wrap gap-2">
                    {mentor.reasons.map((reason, index) => (
                      <span key={index} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {mentor.skills.slice(0, 3).map((skill, index) => (
                    <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <button className="flex-1 px-3 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 transition-colors">
                    Request Mentorship
                  </button>
                  <button className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors">
                    Connect & Chat
                  </button>
                  <button 
                    onClick={() => openModal(mentor)}
                    className="px-3 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors flex items-center justify-center"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mentorship Requests - FULL WIDTH */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-violet-600" />
              Mentorship Requests
            </h2>
            
            <div className="flex space-x-2 mt-3 md:mt-0">
              {['all', 'pending', 'accepted', 'completed'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 text-sm rounded-lg capitalize ${
                    activeFilter === filter
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {filter}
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
              {filteredRequests.map((request) => (
                <div key={request.id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {request.studentName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{request.studentName}</h3>
                        <p className="text-sm text-slate-600">{request.studentMajor} • Class of {request.graduationYear}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end">
                      <span className={`text-xs px-2 py-1 rounded-full ${getRelevanceColor(request.aiRelevanceScore)}`}>
                        {request.aiRelevanceScore}% match
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full mt-1 ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-700 mb-3">{request.purpose}</p>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">{request.message}</p>
                  
                  <div className="flex flex-wrap gap-1 mb-4">
                    {request.skills.slice(0, 4).map((skill, index) => (
                      <span key={index} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">
                      Requested: {new Date(request.requestedAt).toLocaleDateString()}
                    </span>
                    <div className="flex space-x-2">
                      {request.status === 'pending' && (
                        <>
                          <button className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                            Accept
                          </button>
                          <button className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                            Suggest Time
                          </button>
                          <button className="px-3 py-1.5 text-xs bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                            Decline
                          </button>
                        </>
                      )}
                      {request.status === 'accepted' && (
                        <button className="px-3 py-1.5 text-xs bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                          Schedule Session
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI Match Details Modal */}
      {isModalOpen && selectedMentor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">AI Match Details</h3>
                <button 
                  onClick={closeModal}
                  className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xl">
                  {selectedMentor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-900">{selectedMentor.name}</h4>
                  <p className="text-slate-600">{selectedMentor.title}</p>
                  <div className="flex items-center mt-1">
                    <span className="text-sm font-bold text-violet-600 mr-2">{selectedMentor.aiMatch}% Match</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${getFitColor(selectedMentor.fit)}`}>
                      {selectedMentor.fit}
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
                    {selectedMentor.skills.map((skill, index) => (
                      <li key={index} className="flex items-center text-sm text-slate-700">
                        <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Briefcase className="w-4 h-4 text-blue-500 mr-2" />
                    Industry Relevance
                  </h5>
                  <p className="text-sm text-slate-700">{selectedMentor.experience}</p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 text-violet-500 mr-2" />
                    Availability Alignment
                  </h5>
                  <p className="text-sm text-slate-700">{selectedMentor.availability}</p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <MessageSquare className="w-4 h-4 text-green-500 mr-2" />
                    Communication Style Match
                  </h5>
                  <p className="text-sm text-slate-700">{selectedMentor.communicationStyle}</p>
                </div>
                
                <div>
                  <h5 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <User className="w-4 h-4 text-purple-500 mr-2" />
                    Mentorship History Match
                  </h5>
                  <p className="text-sm text-slate-700">{selectedMentor.history}</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-slate-200">
                <button 
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
                <button className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">
                  Request Mentorship
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIMentorshipMatching;