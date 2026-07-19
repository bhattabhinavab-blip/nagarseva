export const categoryInfo = {
  pothole: { icon: '🕳️', label: 'Pothole', color: '#D2691E' },
  drainage: { icon: '💧', label: 'Drainage', color: '#1E90FF' },
  garbage: { icon: '🗑️', label: 'Garbage', color: '#8B7355' },
  streetlight: { icon: '💡', label: 'Street Light', color: '#FFD700' },
  footpath_encroachment: { icon: '🚫', label: 'Footpath Encroachment', color: '#FF6347' },
  feels_unsafe: { icon: '⚠️', label: 'Feels Unsafe', color: '#DC143C' },
  other: { icon: '📌', label: 'Other', color: '#808080' }
};

export const statusColors = {
  open: '#4CAF50',
  escalated: '#FFA500',
  resolved: '#90EE90',
  disputed: '#DC143C'
};

export const formatDaysOpen = (createdAt) => {
  const created = new Date(createdAt);
  const now = new Date();
  const days = Math.floor((now - created) / (1000 * 60 * 60 * 24));
  return days === 0 ? 'Today' : `${days} day${days > 1 ? 's' : ''} open`;
};

export const getCategoryIcon = (category) => {
  return categoryInfo[category]?.icon || '📌';
};

export const getCategoryLabel = (category) => {
  return categoryInfo[category]?.label || 'Other';
};
