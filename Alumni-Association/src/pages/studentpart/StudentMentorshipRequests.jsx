import React, { useState, useEffect } from 'react';
import databaseService from '../../services/databaseService';

const StudentMentorshipRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('pending'); // pending, accepted, declined

  // Fetch mentorship requests
  useEffect(() => {
    const fetchRequests = async () => {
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

    fetchRequests();
  }, []);

  // Filter requests by status
  const pendingRequests = requests.filter(req => req.status === 'pending');
  const acceptedRequests = requests.filter(req => req.status === 'accepted');
  const declinedRequests = requests.filter(req => req.status === 'declined');

  // Get current tab requests
  const getCurrentTabRequests = () => {
    switch (activeTab) {
      case 'pending': return pendingRequests;
      case 'accepted': return acceptedRequests;
      case 'declined': return declinedRequests;
      default: return pendingRequests;
    }
  };

  // Format date and time
  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Calculate time remaining for scheduled sessions
  const getTimeRemaining = (scheduledTime) => {
    if (!scheduledTime) return '';
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diffMs = scheduled - now;
    const diffDays = Math.floor(diffMs / 86400000);
    const diffHrs = Math.floor((diffMs % 86400000) / 3600000);
    const diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000);
    
    if (diffDays > 0) {
      return `Starts in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHrs > 0) {
      return `Starts in ${diffHrs} hour${diffHrs > 1 ? 's' : ''}`;
    } else if (diffMins > 0) {
      return `Starts in ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
    } else {
      return 'Starting soon';
    }
  };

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

  const currentRequests = getCurrentTabRequests();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">My Mentorship Requests</h1>
          <p className="text-gray-600 mt-1">Track the status of your mentorship requests</p>
        </div>
        
        <div className="p-6">
          {/* Tabs */}
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === 'pending'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending ({pendingRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('accepted')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === 'accepted'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Accepted ({acceptedRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('declined')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === 'declined'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Declined ({declinedRequests.length})
            </button>
          </div>
          
          {/* Requests List */}
          {currentRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">
                {activeTab === 'pending' ? '📭' : activeTab === 'accepted' ? '🤝' : '📁'}
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">
                {activeTab === 'pending' 
                  ? 'No pending requests' 
                  : activeTab === 'accepted' 
                    ? 'No accepted requests' 
                    : 'No declined requests'}
              </h3>
              <p className="text-gray-600">
                {activeTab === 'pending' 
                  ? 'Your mentorship requests will appear here once you send them.' 
                  : activeTab === 'accepted' 
                    ? 'Accepted mentorship requests will appear here.' 
                    : 'Declined requests will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {currentRequests.map((request) => (
                <div key={request._id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{request.mentorName}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Requested on {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      request.status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : request.status === 'accepted' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                    }`}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mt-3">{request.message}</p>
                  
                  {request.scheduledTime && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg">
                      <p className="text-sm font-medium text-green-800">
                        🕒 Scheduled Session
                      </p>
                      <p className="text-sm text-green-700 mt-1">
                        {formatDateTime(request.scheduledTime)}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        ⏳ {getTimeRemaining(request.scheduledTime)}
                      </p>
                    </div>
                  )}
                  
                  {request.alumniResponse && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-800">
                        Mentor's Response
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        {request.alumniResponse}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentMentorshipRequests;