/**
 * Format bytes to human readable format (KB, MB, GB)
 */
export const formatBytes = (bytes, decimals = 1) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

/**
 * Format ISO date string into readable editorial format
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Format time relative or exact
 */
export const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format compression percentage with sign and color indicator
 */
export const formatCompression = (percentage) => {
  if (percentage === undefined || percentage === null) return '0%';
  const num = Number(percentage);
  if (num > 0) return `-${num.toFixed(1)}%`;
  if (num < 0) return `+${Math.abs(num).toFixed(1)}%`;
  return '0%';
};

