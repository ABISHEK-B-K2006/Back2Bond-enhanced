import React, { useState } from 'react';

const AIMentorshipRequests = ({ requests = [] }) => {
  const [activeTab, setActiveTab] = useState('active'); // pending, active, closed

  // Filter requests by status
  const pendingRequests = requests.filter(req => req.status === 'pending');
  const activeRequests = requests.filter(req => req.status === 'accepted');
  const closedRequests = requests.filter(req => req.status === 'declined' || req.status === 'closed');

  // Get the current tab content
  const getCurrentTabContent = () => {
    switch (activeTab) {
      case 'pending':
        return renderPendingRequests();
      case 'active':
        return renderActiveRequests();
      case 'closed':
        return renderClosedRequests();
      default:
        return renderActiveRequests();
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

  // Render pending requests
  const renderPendingRequests = () => {
    if (pendingRequests.length === 0) {
      return (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-gray-600">No pending requests</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {pendingRequests.map((request) => (
          <div key={request._id || request.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold">{request.mentorName}</h3>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                🕒 Pending
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              Sent {new Date(request.requestedAt || request.requestDate).toLocaleDateString()}
            </p>
            <p className="text-sm text-gray-700 mb-3">{request.message}</p>
            
            <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
              🤖 AI predicts response within 24 hrs
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render active requests
  const renderActiveRequests = () => {
    if (activeRequests.length === 0) {
      return (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">🤝</div>
          <p className="text-gray-600">No active mentorships</p>
          <p className="text-sm text-gray-500 mt-2">Start by requesting mentorship from recommended mentors</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {activeRequests.map((request) => (
          <div key={request._id || request.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold">{request.mentorName}</h3>
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                ✅ Accepted
              </span>
            </div>
            
            {request.scheduledTime && (
              <div className="mb-3 p-2 bg-green-50 rounded-lg">
                <p className="text-xs text-green-800 font-medium">
                  🕒 Scheduled for {formatDateTime(request.scheduledTime)}
                </p>
                <p className="text-xs text-green-700 mt-1">
                  ⏳ {getTimeRemaining(request.scheduledTime)}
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
            
            <div className="flex items-center justify-between">
              <div className="text-xs">
                <span className="text-gray-500">AI sentiment: </span>
                <span className="font-medium">
                  🙂 Positive
                </span>
              </div>
              
              <button className="px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700">
                💬 Message
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render closed/declined requests
  const renderClosedRequests = () => {
    if (closedRequests.length === 0) {
      return (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📁</div>
          <p className="text-gray-600">No closed requests</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {closedRequests.map((request) => (
          <div key={request._id || request.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold">{request.mentorName}</h3>
              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                ❌ {request.status === 'declined' ? 'Declined' : 'Closed'}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              {request.status === 'declined' ? 'Declined on' : 'Closed on'} {new Date(request.updatedAt || request.closedDate || request.requestedAt || request.requestDate).toLocaleDateString()}
            </p>
            
            {request.alumniResponse && (
              <div className="mt-2 p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-700">
                  <span className="font-medium">Mentor's note:</span> {request.alumniResponse}
                </p>
              </div>
            )}
            
            {!request.alumniResponse && (
              <div className="mt-2 p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-700">
                  <span className="font-medium">AI Summary:</span> Mentor is currently at capacity. Try reaching out in a few weeks.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    // Updated with modern styling and improved layout
    <div className="bg-white rounded-xl p-5 shadow">
      <h3 className="font-semibold mb-3">My Mentorship Requests</h3>

      {/* Status Pills */}
      <div className="flex gap-3 mb-4">
        <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">Pending ({pendingRequests.length})</span>
        <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">Active ({activeRequests.length})</span>
        <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full">Closed ({closedRequests.length})</span>
      </div>

      {/* Tab Content */}
      <div className="min-h-[200px]">
        {getCurrentTabContent()}
      </div>
      
      {/* Empty State Illustration */}
      {(pendingRequests.length === 0 && activeRequests.length === 0 && closedRequests.length === 0) && (
        <p className="text-sm text-gray-500 text-center mt-6">
          No active mentorships yet.<br />
          Start by requesting a mentor.
        </p>
      )}
    </div>
  );
};

export default AIMentorshipRequests;