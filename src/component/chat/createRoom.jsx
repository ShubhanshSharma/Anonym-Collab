'use client';

import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { useState } from 'react';

export default function NewRoomPopup({ isOpen, onClose }) {
  const [emailInput, setEmailInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState('');

  // const [token, setToken] = useState<string || null>('');
  const {token} = useAuth();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleAddParticipant = () => {
    setError('');
    
    if (!emailInput.trim()) {
      setError('Please enter an email address');
      return;
    }

    if (!validateEmail(emailInput.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    if (participants.some(p => p.email === emailInput.trim())) {
      setError('This email is already added');
      return;
    }

    if (participants.length >= 5) {
      setError('Maximum 5 participants allowed');
      return;
    }

    // Add participant with empty name and default option
    setParticipants(prev => [
      ...prev,
      { email: emailInput.trim(), name: '', option: 'option 1' }
    ]);
    setEmailInput('');
  };

  const handleRemoveParticipant = (emailToRemove) => {
    setParticipants(prev => prev.filter(p => p.email !== emailToRemove));
    setError('');
  };

  const handleUpdateParticipant = (email, field, value) => {
    setParticipants(prev =>
      prev.map(p =>
        p.email === email ? { ...p, [field]: value } : p
      )
    );
  };

  const handleCreateRoom = async () => {
    if (participants.length === 0) {
      setError('Please add at least one participant');
      return;
    }

    try {

      if(!token){
        alert('no token');
        return;
      }
      
      const payload = {
        title: titleInput,
        participants,
      };

      // console.log(payload);

      console.log("Payload sent:");
      console.log(JSON.stringify(payload, null, 2));

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/chat/rooms`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            // Add auth if needed
            Authorization: token
          },
        }
      );

      console.log("Room created:", res.data);

      // Optionally, update UI with new room
      // setRooms(prev => [...prev, res.data.chatRoom]);

      handleClose();
    } catch (error) {
      console.error("Error creating room:", error.response?.data || error.message);
      setError(error.response?.data?.message || 'Failed to create room');
    }
  };

  const handleClose = () => {
    setEmailInput('');
    setParticipants([]);
    setError('');
    setTitleInput('');
    onClose();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddParticipant();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-xs bg-opacity-50 z-40"
        onClick={handleClose}
      />
      
      {/* Popup */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Create New Room
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[70vh]">
            {/* add title section */}
            <div className='mb-6'>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Title
              </label>

              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Enter Room Title"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Add Participant Section */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Participants
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter client's email"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={participants.length >= 5}
                />
                <button
                  onClick={handleAddParticipant}
                  disabled={participants.length >= 5}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
              
              {/* Error Message */}
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
              
              {/* Participant Count */}
              <p className="text-gray-500 text-sm mt-2">
                {participants.length}/5 participants added
              </p>
            </div>

            {/* Participants List */}
            {participants.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Added Participants:
                </h3>
                <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
                  {participants.map((p, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2 bg-gray-50 p-3 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800 truncate flex-1">
                          {p.email}
                        </span>
                        <button
                          onClick={() => handleRemoveParticipant(p.email)}
                          className="text-red-500 hover:text-red-700 ml-2 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Name Field */}
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          handleUpdateParticipant(p.email, 'name', e.target.value)
                        }
                        placeholder="Enter participant's name"
                        className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />

                      {/* Dropdown */}
                      <select
                        value={p.option}
                        onChange={(e) =>
                          handleUpdateParticipant(p.email, 'option', e.target.value)
                        }
                        className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option>Admin</option>
                        <option>Sub-Admin</option>
                        <option>client</option>
                        <option>Employee</option>
                        <option>Manager</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateRoom}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Create Room
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
