import React from 'react';

const AIProfileStatus = ({ studentData }) => {
  // Calculate profile completeness
  const calculateCompleteness = (profile) => {
    if (!profile) return 0;
    
    const fields = [
      profile.name,
      profile.domain,
      profile.skills && profile.skills.length > 0,
      profile.interests && profile.interests.length > 0,
      profile.graduationYear,
      profile.timeZone
    ];
    
    const filledFields = fields.filter(Boolean).length;
    return Math.round((filledFields / fields.length) * 100);
  };

  // Detect interests from profile
  const detectInterests = (profile) => {
    if (!profile) return [];
    
    const interests = [];
    if (profile.interests && profile.interests.length > 0) {
      interests.push(...profile.interests.slice(0, 3));
    } else if (profile.skills && profile.skills.length > 0) {
      interests.push(...profile.skills.slice(0, 3));
    }
    
    return interests;
  };

  // Determine learning style (simplified for demo)
  const determineLearningStyle = (profile) => {
    if (!profile) return 'Balanced';
    
    // This would be determined by AI analysis in a real implementation
    return profile.learningPreference || 'Balanced';
  };

  // Determine career focus
  const determineCareerFocus = (profile) => {
    if (!profile) return 'General';
    
    if (profile.domain) return profile.domain;
    if (profile.interests && profile.interests.length > 0) return profile.interests[0];
    if (profile.skills && profile.skills.length > 0) return profile.skills[0];
    
    return 'General';
  };

  const completeness = calculateCompleteness(studentData?.profile);
  const interests = detectInterests(studentData?.profile);
  const learningStyle = determineLearningStyle(studentData?.profile);
  const careerFocus = determineCareerFocus(studentData?.profile);

  return (
    // Updated with gradient background and modern UI elements
    <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow-lg mb-8">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Your AI Mentorship Profile</h2>
        <button className="text-sm text-white/80 hover:text-white underline">
          ⚙ Refine AI Preferences
        </button>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Profile Completeness</span>
          <span>{completeness}%</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full">
          <div 
            className="h-2 w-full bg-emerald-400 rounded-full animate-pulse" 
            style={{ width: `${completeness}%` }}
          ></div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {interests.length > 0 ? (
          interests.map((interest, index) => (
            <span key={index} className="bg-white/20 px-3 py-1 text-sm rounded-full">
              {interest}
            </span>
          ))
        ) : (
          <span className="text-white/70 text-sm">Not detected yet</span>
        )}
      </div>
      
      {completeness < 70 && (
        <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-300/30 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-300 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">
              Complete your profile to get better AI recommendations
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIProfileStatus;