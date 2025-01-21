import React, { useEffect, useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import './Profile.css'; // Assuming you have a CSS file for styling
import { useUserContext } from '../../UserContext'; // Import UserContext

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

interface ProfileData {
  username: string;
  fullName: string;
  email: string;
  profilePicture?: string;
}

function Profile() {
  const context = useUserContext(); // Get user context
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  useEffect(() => {
    fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/profile`, {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then(data => {
      setProfile(data);
      setLoading(false);
    })
    .catch(error => {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
      setLoading(false);
    });
  }, []);

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setSnackbarMessage("New passwords do not match!");
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/profile`, {
        method: 'PUT', // Use PUT method for updating
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: profile?.fullName,
          email: profile?.email,
          currentPassword,
          newPassword: newPassword || undefined, // Send newPassword only if it's provided
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const updatedProfile = await response.json();
      setProfile(updatedProfile); // Update the profile state with the new data
      setSnackbarMessage("Profile updated successfully!");
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSnackbarMessage('Failed to update profile');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (name === 'currentPassword') setCurrentPassword(value);
    else if (name === 'newPassword') setNewPassword(value);
    else if (name === 'confirmPassword') setConfirmPassword(value);
    else setProfile(prev => ({ ...prev!, [name]: value }));
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center">Error: {error}</div>;
  }

  if (!profile) {
    return <div className="text-center">No profile data available.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">User Information</h2>
        <p className="mt-2"><strong>Username:</strong> {profile.username}</p>
        <p className="mt-2"><strong>Full Name:</strong> {profile.fullName}</p>
        <p className="mt-2"><strong>Email:</strong> {profile.email}</p>
        {profile.profilePicture && (
          <img src={profile.profilePicture} alt="Profile" className="mt-4 w-32 h-32 rounded-full object-cover" />
        )}
      </div>
      {editMode ? (
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <label className="block">
            <span className="text-gray-700">Full Name:</span>
            <input type="text" name="fullName" value={profile?.fullName} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
          </label>
          <label className="block">
            <span className="text-gray-700">Email:</span>
            <input type="email" name="email" value={profile?.email} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
          </label>
          <label className="block">
            <span className="text-gray-700">Current Password:</span>
            <input type="password" name="currentPassword" value={currentPassword} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
          </label>
          <label className="block">
            <span className="text-gray-700">New Password:</span>
            <input type="password" name="newPassword" value={newPassword} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
          </label>
          <label className="block">
            <span className="text-gray-700">Confirm New Password:</span>
            <input type="password" name="confirmPassword" value={confirmPassword} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
          </label>
          <div className="flex space-x-4">
            <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Save Changes</button>
            <button type="button" onClick={() => setEditMode(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Cancel</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setEditMode(true)} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Edit Profile</button>
      )}
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default Profile;