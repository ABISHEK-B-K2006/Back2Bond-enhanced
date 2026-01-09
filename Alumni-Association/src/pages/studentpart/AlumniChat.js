import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import databaseService from '../../services/databaseService';
import ChatBox from '../../components/Messaging/ChatBox';

const AlumniChat = () => {
  const { user } = useAuth();
  const [alumniList, setAlumniList] = useState([]);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Debug logging for user data
  useEffect(() => {
    console.log('Current user in AlumniChat:', user);
  }, [user]);

  // Fetch alumni that the student is following
  useEffect(() => {
    const fetchFollowedAlumni = async () => {
      try {
        setLoading(true);
        // Fetch actual followed alumni from the database
        const response = await databaseService.getFollowing();
        console.log('Following response:', response);
        
        if (response.success) {
          // Transform the following data to match our UI structure
          const transformedAlumni = response.data.following.map(followRecord => {
            // Handle different possible data structures
            let alumni;
            if (followRecord.followingId) {
              // Populated structure
              alumni = followRecord.followingId;
            } else if (followRecord.following) {
              // Alternative structure
              alumni = followRecord.following;
            } else {
              // Direct structure
              alumni = followRecord;
            }
            
            // Check if alumni data exists
            if (!alumni) {
              console.error('Missing alumni data in follow record:', followRecord);
              return null;
            }
            
            // Ensure we have the required fields
            if (!alumni.firstName || !alumni.lastName) {
              console.error('Missing required alumni fields:', alumni);
              return null;
            }
            
            return {
              id: alumni._id || alumni.id || '',
              name: `${alumni.firstName} ${alumni.lastName}`,
              department: alumni.department || 'Unknown Department',
              graduationYear: alumni.gradYear || alumni.year || alumni.graduationYear || 'N/A',
              avatar: alumni.firstName.charAt(0) + (alumni.lastName ? alumni.lastName.charAt(0) : ''),
              online: false, // We don't have real-time online status yet
              lastMessage: 'Click to view messages',
              time: 'Just now',
              unread: 0
            };
          }).filter(alumni => alumni !== null); // Filter out any null entries
          setAlumniList(transformedAlumni);
          if (transformedAlumni.length > 0) {
            setSelectedAlumni(transformedAlumni[0]);
          }
        } else {
          // Fallback to mock data if API fails
          const mockAlumni = [
            {
              id: '1',
              name: 'Dr. Jane Smith',
              department: 'Computer Science',
              graduationYear: '2010',
              avatar: 'JS',
              online: true,
              lastMessage: 'Check out this opportunity!',
              time: '10:30 AM',
              unread: 2
            },
            {
              id: '2',
              name: 'Robert Chen',
              department: 'Data Science',
              graduationYear: '2015',
              avatar: 'RC',
              online: true,
              lastMessage: 'Meeting scheduled for tomorrow',
              time: '9:15 AM',
              unread: 0
            }
          ];
          setAlumniList(mockAlumni);
          if (mockAlumni.length > 0) {
            setSelectedAlumni(mockAlumni[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching followed alumni:', err);
        setError('Failed to load alumni: ' + err.message);
        // Fallback to mock data on error
        const mockAlumni = [
          {
            id: '1',
            name: 'Dr. Jane Smith',
            department: 'Computer Science',
            graduationYear: '2010',
            avatar: 'JS',
            online: true,
            lastMessage: 'Check out this opportunity!',
            time: '10:30 AM',
            unread: 2
          },
          {
            id: '2',
            name: 'Robert Chen',
            department: 'Data Science',
            graduationYear: '2015',
            avatar: 'RC',
            online: true,
            lastMessage: 'Meeting scheduled for tomorrow',
            time: '9:15 AM',
            unread: 0
          }
        ];
        setAlumniList(mockAlumni);
        if (mockAlumni.length > 0) {
          setSelectedAlumni(mockAlumni[0]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFollowedAlumni();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-red-500 text-center">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left Sidebar - Alumni List */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800 mb-4">Alumni Chats</h1>
          <div className="relative">
            <input
              type="text"
              placeholder="Search alumni..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Alumni List */}
        <div className="flex-1 overflow-y-auto">
          {alumniList.map((alumni) => (
            <div 
              key={alumni.id}
              className={`flex items-center p-4 border-b border-gray-100 cursor-pointer transition-all duration-200 hover:bg-blue-50 ${
                selectedAlumni && selectedAlumni.id === alumni.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
              }`}
              onClick={() => {
                console.log('Selected alumni:', alumni);
                setSelectedAlumni(alumni);
              }}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold">
                  {alumni.avatar}
                </div>
                {alumni.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-gray-900 truncate">{alumni.name}</h3>
                  <span className="text-xs text-gray-500">{alumni.time}</span>
                </div>
                <div className="flex justify-between">
                  <p className="text-sm text-gray-600 truncate">{alumni.department}, {alumni.graduationYear}</p>
                  {alumni.unread > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {alumni.unread}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">{alumni.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Section - Chat Window or Placeholder */}
      <div className="flex-1 flex flex-col">
        {selectedAlumni ? (
          <ChatBox 
            currentUserId={user.id}
            otherUserId={selectedAlumni.id}
            otherUserName={selectedAlumni.name}
            onClose={() => setSelectedAlumni(null)}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Select an Alumni to Chat</h2>
              <p className="text-gray-600 max-w-md">
                Choose an alumni from the list on the left to start a conversation. 
                You can only message alumni you are following.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlumniChat;