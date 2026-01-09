import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import databaseService from '../../services/databaseService';

const MentorshipRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('date'); // date, match, priority
  const [viewMode, setViewMode] = useState('grid'); // grid, timeline
  const [loading, setLoading] = useState(true);
  const [selectedRequests, setSelectedRequests] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [error, setError] = useState(null);
  
  // Scheduling menu state (small centered card instead of popup)
  const [showScheduleMenu, setShowScheduleMenu] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  // Fetch real mentorship requests
  const fetchMentorshipRequests = async () => {
    try {
      setLoading(true);
      const response = await databaseService.getMentorshipRequests();
      
      if (response.success) {
        setRequests(response.data);
      } else {
        setError(response.message || 'Failed to fetch mentorship requests');
      }
    } catch (err) {
      console.error('Error fetching mentorship requests:', err);
      setError('Failed to fetch mentorship requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentorshipRequests();
  }, []);

  const openScheduleMenu = (request) => {
    setSelectedRequest(request);
    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
    setSelectedTime("18:00");
    setShowScheduleMenu(true);
  };

  const confirmSchedule = async () => {
    try {
      if (!selectedDate || !selectedTime) {
        alert('Please select both date and time');
        return;
      }

      const scheduledDateTime = `${selectedDate}T${selectedTime}:00`;

      // Call the API to accept the request with scheduled time
      const response = await databaseService.updateMentorshipRequestStatus(
        selectedRequest._id, 
        'accepted',
        {
          scheduledTime: scheduledDateTime,
          alumniResponse: 'Looking forward to guiding you'
        }
      );
      
      if (response.success) {
        // Update the request status locally
        setRequests(requests.map(request => 
          request._id === selectedRequest._id 
            ? { ...request, status: 'accepted', scheduledTime: scheduledDateTime } 
            : request
        ));
        setShowScheduleMenu(false);
        // Refresh the requests to ensure consistency
        await fetchMentorshipRequests();
      } else {
        alert(response.message || 'Failed to schedule mentorship');
      }
    } catch (error) {
      console.error('Error scheduling mentorship:', error);
      alert('Failed to schedule mentorship');
    }
  };

  const handleRequestAction = async (request, action) => {
    try {
      if (action === 'suggest-time') {
        // Handle suggest time action
        openScheduleMenu(request);
        return;
      }
      
      if (action === 'accepted') {
        // Open schedule menu when accepting a request
        openScheduleMenu(request);
        return;
      }
      
      if (action === 'declined') {
        // For decline action
        const response = await databaseService.updateMentorshipRequestStatus(
          request._id, 
          'declined',
          {
            alumniResponse: 'Thank you for your request'
          }
        );
        
        if (response.success) {
          setRequests(requests.map(r => 
            r._id === request._id ? { ...r, status: 'declined' } : r
          ));
          // Refresh the requests to ensure consistency
          await fetchMentorshipRequests();
        } else {
          alert(response.message || 'Failed to decline request');
        }
        return;
      }
    } catch (error) {
      console.error('Error updating request status:', error);
      alert('Failed to update request status');
    }
  };

  const handleBulkAction = (action) => {
    const updatedRequests = requests.map(request => 
      selectedRequests.includes(request._id) ? { ...request, status: action } : request
    );
    setRequests(updatedRequests);
    setSelectedRequests([]);
    setSelectAll(false);
  };

  const handleSelectRequest = (id) => {
    if (selectedRequests.includes(id)) {
      setSelectedRequests(selectedRequests.filter(requestId => requestId !== id));
    } else {
      setSelectedRequests([...selectedRequests, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRequests([]);
    } else {
      setSelectedRequests(getFilteredRequests().map(request => request._id));
    }
    setSelectAll(!selectAll);
  };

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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getFilteredRequests = () => {
    let filtered = requests;
    
    // Apply filter
    if (filter !== 'all') {
      filtered = requests.filter(request => request.status === filter);
    }
    
    // Apply sorting
    switch (sort) {
      case 'match':
        filtered = [...filtered].sort((a, b) => b.aiRelevanceScore - a.aiRelevanceScore);
        break;
      case 'date':
        filtered = [...filtered].sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));
        break;
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered = [...filtered].sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        break;
      default:
        break;
    }
    
    return filtered;
  };

  const getPendingRequestsCount = () => {
    return requests.filter(request => request.status === 'pending').length;
  };

  const getHighRelevanceCount = () => {
    return requests.filter(request => request.status === 'pending' && request.aiRelevanceScore >= 90).length;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const filteredRequests = getFilteredRequests();
  const pendingCount = getPendingRequestsCount();
  const highRelevanceCount = getHighRelevanceCount();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-red-800">Error Loading Requests</h3>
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
    );
  }

  // Card component for consistent styling
  const Card = ({ children, className = '' }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition-all duration-200 hover:shadow-md ${className}`}>
      {children}
    </div>
  );

  // Grid Card Component
  const RequestCard = ({ request }) => (
    <div className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200 h-full flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
            {request.studentName.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{request.studentName}</h3>
            <p className="text-sm text-gray-600">{request.studentMajor || 'Computer Science'} • {request.graduationYear || '2024'}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRelevanceColor(90)} mb-1`}>
            90% match
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
          </span>
        </div>
      </div>
      
      <div className="mb-3">
        <p className="text-sm text-gray-700 line-clamp-2">{request.message}</p>
      </div>
      
      <div className="flex flex-wrap gap-1 mb-3">
        {request.skills && request.skills.slice(0, 3).map((skill, index) => (
          <span key={index} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
            {skill}
          </span>
        ))}
        {request.skills && request.skills.length > 3 && (
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
            +{request.skills.length - 3}
          </span>
        )}
      </div>
      
      {request.scheduledTime && (
        <div className="mb-3 p-2 bg-green-50 rounded-lg">
          <p className="text-xs text-green-800 font-medium">
            🕒 Scheduled for {formatDateTime(request.scheduledTime)}
          </p>
        </div>
      )}
      
      {request.alumniResponse && (
        <div className="mb-3 p-2 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-800">
            📝 {request.alumniResponse}
          </p>
        </div>
      )}
      
      <div className="mt-auto pt-3 border-t border-gray-100">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={selectedRequests.includes(request._id)}
              onChange={() => handleSelectRequest(request._id)}
              className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
            />
          </div>
          <div className="flex space-x-2">
            {request.status === 'pending' && (
              <>
                <button
                  onClick={() => handleRequestAction(request, 'accepted')}
                  className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                  title="Accept"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button
                  onClick={() => handleRequestAction(request, 'suggest-time')}
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                  title="Suggest Time"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button
                  onClick={() => handleRequestAction(request, 'declined')}
                  className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                  title="Decline"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </>
            )}
            {request.status === 'accepted' && (
              <button
                className="p-2 bg-purple-100 text-purple-600 rounded-lg"
                title="Scheduled"
                disabled
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            )}
            {request.status === 'declined' && (
              <button
                className="p-2 bg-gray-100 text-gray-600 rounded-lg"
                title="Declined"
                disabled
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Simplified Header */}
      <div className="bg-white rounded-xl p-4 border border-gray-200">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Mentorship Requests</h1>
          <button 
            onClick={fetchMentorshipRequests}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200">
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === 'all' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Requests
          </button>
          <button 
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === 'pending' 
                ? 'bg-yellow-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pending
          </button>
          <button 
            onClick={() => setFilter('accepted')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === 'accepted' 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Accepted
          </button>
          <button 
            onClick={() => setFilter('declined')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === 'declined' 
                ? 'bg-red-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Declined
          </button>
        </div>
      </div>

      {/* Requests Grid - Full Width */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRequests.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl p-8 border border-gray-200 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No requests found</h3>
            <p className="text-gray-600">
              {filter === 'all' 
                ? 'You have no mentorship requests at the moment.' 
                : `You have no ${filter} requests.`}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <RequestCard key={request._id} request={request} />
          ))
        )}
      </div>

      {/* Small Center Menu (Floating Card) */}
      {showScheduleMenu && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/20 z-50" onClick={() => setShowScheduleMenu(false)}>
          <div className="w-[380px] bg-white p-6 rounded-xl shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold mb-4 text-center">
              Schedule Mentorship Session
            </h2>

            <label className="text-sm font-medium">Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full mt-1 mb-4 p-2 border rounded-lg"
            />

            <label className="text-sm font-medium">Select Time</label>
            <input
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full mt-1 mb-5 p-2 border rounded-lg"
            />

            <div className="flex space-x-3">
              <button 
                onClick={() => setShowScheduleMenu(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={confirmSchedule}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorshipRequests;