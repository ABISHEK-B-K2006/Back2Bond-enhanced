import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import AlumniInbox from '../../components/Messaging/AlumniInbox';

const AlumniStudentChat = () => {
  const { user } = useAuth();

  // Debug logging for user data
  React.useEffect(() => {
    console.log('Current user in AlumniStudentChat:', user);
    if (user) {
      console.log('User ID:', user.id);
      console.log('User ID type:', typeof user.id);
      console.log('User ID length:', user.id?.length);
    }
  }, [user]);

  return (
    <AlumniInbox user={user} />
  );
};

export default AlumniStudentChat;
