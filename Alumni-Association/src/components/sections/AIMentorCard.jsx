import React from 'react';

const AIMentorCard = ({ mentor, onViewProfile, onRequestMentorship, hasRequestedMentor, followStatus }) => {
  // Calculate match score visualization
  const renderMatchScoreBar = (score) => {
    const scorePercentage = Math.min(100, Math.max(0, score));
    const filledBars = Math.floor(scorePercentage / 10);
    const emptyBars = 10 - filledBars;
    
    return (
      <div className="flex items-center">
        <div className="flex">
          {[...Array(filledBars)].map((_, i) => (
            <div key={`filled-${i}`} className="w-3 h-3 bg-green-500 rounded-sm mr-1"></div>
          ))}
          {[...Array(emptyBars)].map((_, i) => (
            <div key={`empty-${i}`} className="w-3 h-3 bg-gray-200 rounded-sm mr-1"></div>
          ))}
        </div>
        <span className="ml-2 text-sm font-medium text-gray-700">{scorePercentage}% AI Match</span>
      </div>
    );
  };

  // Determine confidence label and color
  const getConfidenceData = (score) => {
    if (score >= 80) {
      return { label: 'Excellent Fit', color: 'bg-green-100 text-green-800', icon: '🟢' };
    } else if (score >= 60) {
      return { label: 'Good Fit', color: 'bg-yellow-100 text-yellow-800', icon: '🟡' };
    } else {
      return { label: 'Exploratory Match', color: 'bg-blue-100 text-blue-800', icon: '🔵' };
    }
  };

  const confidenceData = getConfidenceData(mentor.score || 0);

  // Render AI reasons as badges
  const renderAIReasons = (mentor) => {
    const reasons = [];
    
    // In a real implementation, these would come from the AI analysis
    // For now, we'll simulate based on the mentor data
    if (mentor.domain && mentor.domain !== 'General') {
      reasons.push('Domain Match');
    }
    
    if (mentor.skills && mentor.skills.length > 0) {
      reasons.push('Skill Overlap');
    }
    
    // Simulate other reasons
    if (mentor.experience > 5) {
      reasons.push('Experience Level');
    }
    
    if (mentor.company) {
      reasons.push('Industry Relevance');
    }
    
    return reasons.slice(0, 3).map((reason, index) => (
      <span key={index} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">
        ✓ {reason}
      </span>
    ));
  };

  return (
    // Updated with hover effect and modern styling
    <div className="bg-white rounded-xl shadow hover:shadow-xl transition p-5 hover:scale-[1.01] transition-transform">
      {/* Layer 1 - Mentor Identity */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center">
          <div className="h-12 w-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold">
            {mentor.name?.split(' ').map(n => n[0]).join('') || 'M'}
          </div>
          <div className="ml-4">
            <h3 className="font-semibold text-lg">{mentor.name || 'Mentor'}</h3>
            <p className="text-sm text-gray-500">
              {mentor.position || 'Position'} at {mentor.company || 'Company'}
            </p>
          </div>
        </div>
        
        {/* Confidence Label */}
        <span className={`text-sm ${confidenceData.color} px-3 py-1 rounded-full`}>
          {confidenceData.icon} {confidenceData.label}
        </span>
      </div>
      
      {/* Layer 2 - AI Match Explanation */}
      <div className="mb-4">
        {/* Match Score Bar */}
        {mentor.score !== undefined && renderMatchScoreBar(mentor.score)}
        
        {/* AI Reasons */}
        <div className="mt-3">
          <div className="text-xs font-medium text-gray-700 mb-1">AI Reasons:</div>
          <div className="flex flex-wrap gap-2">
            {renderAIReasons(mentor)}
          </div>
        </div>
      </div>
      
      {/* Layer 3 - Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onViewProfile(mentor)}
          className="flex-1 border border-indigo-600 text-indigo-600 py-2 rounded-lg hover:bg-indigo-50"
        >
          👁 View Profile
        </button>
        
        <button
          onClick={() => onRequestMentorship(mentor)}
          disabled={hasRequestedMentor(mentor.id)}
          className={`flex-1 py-2 rounded-lg text-sm font-medium ${
            hasRequestedMentor(mentor.id)
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {hasRequestedMentor(mentor.id) ? '✅ Request Sent' : '💬 Connect & Chat'}
        </button>
      </div>
      
      {/* View AI Match Details Button */}
      <div className="mt-3 text-center">
        <button className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
          📊 View AI Match Details
        </button>
      </div>
    </div>
  );
};

export default AIMentorCard;