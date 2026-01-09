import React from 'react';

const AIInsightsPanel = ({ studentData }) => {
  // Simulate AI-detected skills improvement (in a real implementation, this would come from AI analysis)
  const skillsImproving = [
    { name: 'JavaScript', improvement: 75, trend: '↗️' },
    { name: 'React', improvement: 60, trend: '↗️' },
    { name: 'Node.js', improvement: 45, trend: '↗️' },
    { name: 'UI/UX Design', improvement: 30, trend: '➡️' }
  ];

  // Simulate communication confidence trend
  const communicationTrend = [
    { week: 'Week 1', score: 40 },
    { week: 'Week 2', score: 55 },
    { week: 'Week 3', score: 65 },
    { week: 'Week 4', score: 75 }
  ];

  // Simulate mentor effectiveness scores
  const mentorEffectiveness = [
    { name: 'Sarah Johnson', score: 92, domain: 'Frontend Dev' },
    { name: 'Michael Chen', score: 88, domain: 'Backend Systems' },
    { name: 'Priya Sharma', score: 85, domain: 'Product Management' }
  ];

  // Simulate domains to explore
  const domainsToExplore = [
    'Machine Learning',
    'Cloud Architecture',
    'DevOps',
    'Technical Leadership'
  ];

  return (
    // Updated with modern styling and improved layout
    <div className="bg-white rounded-xl p-5 shadow">
      <h3 className="font-semibold mb-4">Your Mentorship Journey (AI Insights)</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Skills Improving */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="mr-2">📈</span>
            Skills Improving
          </h3>
          <div className="space-y-3">
            {skillsImproving.map((skill, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{skill.name}</span>
                  <span className="flex items-center">
                    {skill.trend} {skill.improvement}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-indigo-600 h-2 rounded-full transition-all" 
                    style={{ width: `${skill.improvement}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Communication Confidence Trend */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="mr-2">💬</span>
            Communication Confidence
          </h3>
          <div className="h-32 flex items-end space-x-2 justify-center">
            {communicationTrend.map((point, index) => (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className="w-8 bg-indigo-500 rounded-t hover:bg-indigo-600 transition-colors"
                  style={{ height: `${point.score}%` }}
                ></div>
                <div className="text-xs text-gray-600 mt-1">{point.week}</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-500 mt-2 text-center">
            📈 Trending upward - Great progress!
          </div>
        </div>
        
        {/* Mentor Effectiveness */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="mr-2">🏆</span>
            Mentor Effectiveness
          </h3>
          <div className="space-y-3">
            {mentorEffectiveness.map((mentor, index) => (
              <div key={index} className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-sm">{mentor.name}</div>
                  <div className="text-xs text-gray-500">{mentor.domain}</div>
                </div>
                <div className="flex items-center">
                  <span className="text-sm font-medium mr-2">{mentor.score}</span>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full" 
                      style={{ width: `${mentor.score}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Domains to Explore */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="mr-2">🔍</span>
            Explore Next
          </h3>
          <div className="flex flex-wrap gap-2">
            {domainsToExplore.map((domain, index) => (
              <span 
                key={index} 
                className="px-3 py-1 bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-800 text-sm rounded-full border border-indigo-200 hover:from-indigo-100 hover:to-violet-100 cursor-pointer transition-all"
              >
                {domain}
              </span>
            ))}
          </div>
          <div className="mt-3 text-xs text-gray-500">
            🤖 AI suggests these based on your current skill trajectory
          </div>
        </div>
      </div>
      
      {/* AI Last Updated */}
      <div className="mt-6 pt-4 border-t border-gray-200 text-center">
        <div className="text-sm text-gray-500">
          🔄 AI insights updated 5 minutes ago
        </div>
      </div>
    </div>
  );
};

export default AIInsightsPanel;