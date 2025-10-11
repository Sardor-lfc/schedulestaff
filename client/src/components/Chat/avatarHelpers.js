// Converts a name to initials for avatar display
export const getInitials = (name) => {
  return name ? name.slice(0, 2).toUpperCase() : '??';
};

// Generates a consistent color for an avatar based on the name
export const getAvatarColor = (name) => {
  const colors = [
    '#1e40af',
    '#0891b2',
    '#059669',
    '#7c3aed',
    '#db2777',
    '#dc2626',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// Formats a timestamp into a readable time string
export const formatTime = (time) => {
  const date = time ? new Date(time) : new Date();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
  return `${formattedHours}:${formattedMinutes} ${ampm}`;
};
