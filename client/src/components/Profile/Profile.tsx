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

    // Implement the update logic here
    // Simulate API response
    setTimeout(() => {
      setSnackbarMessage("Profile updated successfully!");
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    }, 1000);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (name === 'currentPassword') setCurrentPassword(value);
    else if (name === 'newPassword') setNewPassword(value);
    else if (name === 'confirmPassword') setConfirmPassword(value);
    else setProfile(prev => ({ ...prev!, [name]: value }));
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!profile) {
    return <div>No profile data available.</div>;
  }

  return (
    <div className="profile-container">
      <h1>Profile</h1>
      {profile && (
        <div className="profile-info">
          <p>Username: {profile.username}</p>
          <p>Full Name: {profile.fullName}</p>
          <p>Email: {profile.email}</p>
          {profile.profilePicture && (
            <img src={profile.profilePicture} alt="Profile" className="profile-picture" />
          )}
        </div>
      )}
      {editMode ? (
        <form onSubmit={handleFormSubmit}>
          <label>
            Full Name:
            <input type="text" name="fullName" value={profile?.fullName} onChange={handleInputChange} />
          </label>
          <label>
            Email:
            <input type="email" name="email" value={profile?.email} onChange={handleInputChange} />
          </label>
          <label>
            Current Password:
            <input type="password" name="currentPassword" value={currentPassword} onChange={handleInputChange} />
          </label>
          <label>
            New Password:
            <input type="password" name="newPassword" value={newPassword} onChange={handleInputChange} />
          </label>
          <label>
            Confirm New Password:
            <input type="password" name="confirmPassword" value={confirmPassword} onChange={handleInputChange} />
          </label>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setEditMode(false)}>Cancel</button>
        </form>
      ) : (
        <button onClick={() => setEditMode(true)}>Edit Profile</button>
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