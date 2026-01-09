import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bell, MessageCircle, User, RefreshCw, Calendar, MapPin, Clock, Award, Plus, CalendarDays, Users, Briefcase, BookOpen } from 'lucide-react';

const CleanAlumniDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('Pending');
  
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // In a real implementation, we would fetch data from various services
        // For now, we'll use mock data but with real user info
        
        const mockData = {
          profile: {
            name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "Alumni User",
            role: user?.currentPosition || "Professional",
            company: user?.company || "Company",
            verified: user?.status === 'verified',
            premium: false, // Would come from user subscription data
            profileCompletion: 85, // Would be calculated from actual profile data
            tagline: "Top Mentor in AI & Data Science"
          },
          availability: {
            nextSlot: "Tomorrow, 10:00 AM - 12:00 PM",
            slots: [
              { day: 'Mon', date: 15, available: true },
              { day: 'Tue', date: 16, available: false },
              { day: 'Wed', date: 17, available: true },
              { day: 'Thu', date: 18, available: false },
              { day: 'Fri', date: 19, available: true },
              { day: 'Sat', date: 20, available: true },
              { day: 'Sun', date: 21, available: false }
            ]
          },
          mentorshipRequests: [
            {
              id: 1,
              studentName: "Alex Johnson",
              skills: ["Machine Learning", "Python", "Data Analysis"],
              message: "Looking for guidance on career paths in AI",
              aiMatchScore: 95,
              priority: "high",
              requestedAt: "30 minutes ago",
              status: "Pending"
            },
            {
              id: 2,
              studentName: "Maria Garcia",
              skills: ["Data Science", "R", "Statistics"],
              message: "Need help with internship applications",
              aiMatchScore: 87,
              priority: "medium",
              requestedAt: "2 hours ago",
              status: "Pending"
            },
            {
              id: 3,
              studentName: "James Wilson",
              skills: ["Web Development", "JavaScript", "React"],
              message: "Seeking advice on transitioning to tech",
              aiMatchScore: 78,
              priority: "low",
              requestedAt: "1 day ago",
              status: "Active"
            }
          ],
          quickActions: [
            { title: "Post Job", icon: <Briefcase size={20} />, path: "/alumni/jobs/post" },
            { title: "Host Event", icon: <Calendar size={20} />, path: "/alumni/events/host" },
            { title: "Review Mentorships", icon: <Users size={20} />, path: "/alumni/mentorship/requests" },
            { title: "Create Knowledge Post", icon: <BookOpen size={20} />, path: "/alumni/knowledge-posts/create" }
          ],
          aiInsights: {
            impactScore: 89,
            studentSatisfaction: 4.7,
            topSkills: ["ML", "Python", "NLP"],
            recommendedStudents: [
              { name: "Sarah Chen", avatar: "SC" },
              { name: "Michael Brown", avatar: "MB" },
              { name: "Priya Sharma", avatar: "PS" },
              { name: "David Kim", avatar: "DK" },
              { name: "Emma Wilson", avatar: "EW" }
            ],
            suggestedActions: [
              "Review Maria's request (High Match)",
              "Post an internship role based on your hiring history"
            ]
          },
          jobs: [
            {
              id: 1,
              title: "Software Engineer Intern",
              company: "TechCorp",
              aiMatchScore: 92,
              tags: ["Java", "Spring Boot", "AWS"],
              posted: "2 days ago"
            },
            {
              id: 2,
              title: "Data Scientist Position",
              company: "DataSystems",
              aiMatchScore: 87,
              tags: ["Python", "TensorFlow", "SQL"],
              posted: "1 week ago"
            },
            {
              id: 3,
              title: "Frontend Developer",
              company: "WebSolutions",
              aiMatchScore: 95,
              tags: ["React", "TypeScript", "CSS"],
              posted: "3 days ago"
            }
          ],
          events: [
            {
              id: 1,
              title: "AI in Healthcare Webinar",
              date: "2023-12-15",
              time: "18:00",
              mode: "Online",
              aiRecommendation: "Based on your expertise in AI"
            },
            {
              id: 2,
              title: "Startup Networking",
              date: "2023-12-20",
              time: "19:00",
              mode: "Offline",
              aiRecommendation: "Matches your interest in entrepreneurship"
            }
          ]
        };
        
        setDashboardData(mockData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboardData();
  }, [user]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
      </div>
    );
  }
  
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl text-gray-600">Unable to load dashboard data</div>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  const { profile, availability, mentorshipRequests, quickActions, aiInsights, jobs, events } = dashboardData;
  
  // Filter mentorship requests based on active filter
  const filteredRequests = mentorshipRequests.filter(request => 
    activeFilter === 'All' || request.status === activeFilter
  );
  
  // Helper functions
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-blue-100 text-blue-800';
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 80) return 'bg-blue-100 text-blue-800';
    return 'bg-violet-100 text-violet-800';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full px-6 py-6 space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Welcome back, {profile.name.split(' ')[0]}!</h1>
            <p className="text-gray-500">Your personalized hub for all alumni activities</p>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full bg-white shadow">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>

            <button 
              onClick={() => navigate('/alumni/chat')}
              className="p-2 rounded-full bg-white shadow"
            >
              <MessageCircle className="w-5 h-5 text-gray-600" />
            </button>

            <button 
              onClick={() => navigate('/alumni/profile')}
              className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 text-white flex items-center justify-center text-sm font-bold">
                {profile.name.split(' ').map(n => n[0]).join('')}
              </div>
              <span className="font-medium hidden md:inline">{profile.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>

        {/* PROFILE COMPLETION */}
        <div className="bg-white rounded-2xl p-5 shadow border border-slate-100">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-gray-700 font-medium">Profile Completion</span>
            <span className="text-sm font-semibold text-violet-600">{profile.profileCompletion}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-violet-500 to-indigo-500" 
              style={{ width: `${profile.profileCompletion}%` }}
            ></div>
          </div>
          
          <div className="mt-3 flex items-center justify-between">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-800">
              <Award className="w-3 h-3 mr-1" />
              {profile.tagline}
            </span>
            <button 
              onClick={() => window.location.reload()}
              className="flex items-center px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </button>
          </div>
        </div>

        {/* GRID — PROFILE LEFT / AVAILABILITY RIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* LEFT CARD */}
          <div className="bg-white rounded-2xl p-6 shadow border border-slate-100 min-h-[220px] flex flex-col justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-2xl font-bold flex items-center justify-center">
                {profile.name.split(' ').map(n => n[0]).join('')}
              </div>

              <div>
                <h2 className="text-xl font-semibold">{profile.name}</h2>
                <p className="text-gray-500">{profile.role} at {profile.company}</p>
                
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.verified && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Verified</span>
                  )}
                  {profile.premium && (
                    <span className="px-2 py-1 bg-violet-100 text-violet-800 text-xs rounded-full">Premium</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-4">
              <button 
                onClick={() => navigate('/alumni/profile')}
                className="px-4 py-2 border rounded-xl bg-white border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Edit Profile
              </button>
              <button 
                onClick={() => navigate('/alumni/mentorship/calendar')}
                className="px-4 py-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700 transition-colors"
              >
                Set Availability
              </button>
            </div>
          </div>

          {/* RIGHT CARD */}
          <div className="bg-white rounded-2xl p-6 shadow border border-slate-100 min-h-[220px] flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-violet-600" />
                Availability Calendar
              </h2>
              <button 
                onClick={() => navigate('/alumni/mentorship/calendar')}
                className="text-violet-600 font-medium hover:text-violet-800 transition-colors"
              >
                Manage Availability
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl text-blue-700 mt-2">
              <p className="flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                <span className="font-medium">Next available slot:</span> {availability.nextSlot}
              </p>
            </div>

            <div>
              <p className="text-gray-600 mt-3 mb-2">Dec 15–21</p>

              <div className="flex items-center gap-3">
                {availability.slots.map((slot, index) => (
                  <div
                    key={index}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm ${
                      slot.available 
                        ? "bg-violet-600 text-white" 
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {slot.date}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mentorship Section */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-600" />
              Mentorship Requests
            </h2>
            <div className="flex space-x-2 mt-2 md:mt-0">
              {['Pending', 'Active', 'Closed', 'All'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1 text-xs rounded-full ${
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
          
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <div key={request.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{request.studentName}</h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {request.skills.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getMatchScoreColor(request.aiMatchScore)}`}>
                      {request.aiMatchScore}% match
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-slate-700 mt-2">{request.message}</p>
                
                <div className="flex justify-between items-center mt-3">
                  <span className="text-xs text-slate-500">{request.requestedAt}</span>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                      Accept
                    </button>
                    <button className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                      Suggest Time
                    </button>
                    <button className="px-3 py-1 text-xs bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                      Decline
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 text-center">
            <button 
              onClick={() => navigate('/alumni/mentorship/requests')}
              className="text-sm text-violet-600 hover:text-violet-800 font-medium flex items-center justify-center mx-auto"
            >
              View All Requests
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-violet-600" />
            Quick Actions
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-100 group"
              >
                <div className="p-3 rounded-full bg-violet-100 text-violet-600 group-hover:bg-violet-200 transition-colors mb-2">
                  {action.icon}
                </div>
                <span className="text-sm font-medium text-slate-700">{action.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI Insights for You
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Mentorship Impact Score */}
            <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-xl p-4 border border-violet-100">
              <div className="text-sm text-slate-600 mb-1">Mentorship Impact Score</div>
              <div className="text-2xl font-bold text-slate-900 flex items-baseline">
                {aiInsights.impactScore}
                <span className="text-base text-slate-500 ml-1">/100</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full mt-2">
                <div 
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" 
                  style={{ width: `${aiInsights.impactScore}%` }}
                ></div>
              </div>
            </div>
            
            {/* Student Satisfaction */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
              <div className="text-sm text-slate-600 mb-1">Student Satisfaction</div>
              <div className="text-2xl font-bold text-slate-900 flex items-baseline">
                {aiInsights.studentSatisfaction}
                <span className="text-base text-slate-500 ml-1">/ 5</span>
              </div>
              <div className="flex mt-2">
                {[...Array(5)].map((_, i) => (
                  <svg 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(aiInsights.studentSatisfaction) ? 'text-amber-400' : 'text-slate-300'}`} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
            
            {/* Top Student Skills */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
              <div className="text-sm text-slate-600 mb-1">Skills You Influence Most</div>
              <div className="flex flex-wrap gap-1 mt-2">
                {aiInsights.topSkills.map((skill, index) => (
                  <span key={index} className="text-xs bg-white text-blue-700 px-2 py-1 rounded-full border border-blue-100">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            
            {/* AI Suggested Actions */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-100">
              <div className="text-sm text-slate-600 mb-1">AI Suggested Actions</div>
              <div className="space-y-2 mt-2">
                {aiInsights.suggestedActions.slice(0, 2).map((action, index) => (
                  <div key={index} className="text-xs text-slate-700 bg-white p-2 rounded-lg border border-amber-100">
                    {action}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Recommended Students Carousel */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="text-sm font-medium text-slate-900 mb-3 flex items-center">
              <Users className="w-4 h-4 mr-2 text-violet-600" />
              Recommended Students to Mentor
            </div>
            <div className="flex space-x-4 overflow-x-auto pb-2">
              {aiInsights.recommendedStudents.map((student, index) => (
                <div key={index} className="flex flex-col items-center flex-shrink-0">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold mb-2">
                    {student.avatar}
                  </div>
                  <div className="text-xs text-slate-700 text-center max-w-[70px] truncate">{student.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Job Opportunities */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-violet-600" />
              Job Opportunities (AI Matched for You)
            </h2>
            <button 
              onClick={() => navigate('/alumni/jobs')}
              className="text-sm text-violet-600 hover:text-violet-800 font-medium flex items-center"
            >
              View All Jobs
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <div key={job.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-slate-900">{job.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${getMatchScoreColor(job.aiMatchScore)}`}>
                    {job.aiMatchScore}% match
                  </span>
                </div>
                
                <p className="text-sm text-slate-600 mb-3">{job.company} • Posted {job.posted}</p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {job.tags.map((tag, index) => (
                    <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
                
                <button className="w-full py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-sm hover:from-violet-700 hover:to-indigo-700 transition-all">
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-violet-600" />
              Upcoming Events
            </h2>
            <button 
              onClick={() => navigate('/alumni/events')}
              className="text-sm text-violet-600 hover:text-violet-800 font-medium flex items-center"
            >
              View All Events
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((event) => (
              <div key={event.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all">
                <h3 className="font-semibold text-slate-900 mb-2">{event.title}</h3>
                
                <div className="flex items-center text-sm text-slate-600 mb-1">
                  <Calendar className="w-4 h-4 mr-2 text-slate-500" />
                  <span>{event.date} at {event.time}</span>
                </div>
                
                <div className="flex items-center text-sm text-slate-600 mb-3">
                  {event.mode === 'Online' ? (
                    <svg className="w-4 h-4 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  ) : (
                    <MapPin className="w-4 h-4 mr-2 text-slate-500" />
                  )}
                  <span>{event.mode}</span>
                </div>
                
                <div className="text-xs text-violet-600 bg-violet-50 p-2 rounded-lg border border-violet-100">
                  🤖 AI Recommendation: {event.aiRecommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CleanAlumniDashboard;