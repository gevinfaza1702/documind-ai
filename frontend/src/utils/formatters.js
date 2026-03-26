/* Formatting utility functions */

/**
 * Format file size in human-readable form.
 * @param {number} bytes - File size in bytes.
 * @returns {string} Formatted file size string.
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent > 0 ? 1 : 0)} ${units[exponent]}`;
}

/**
 * Format a date string to relative time (e.g., "2 hours ago").
 * @param {string} dateStr - ISO date string.
 * @returns {string} Relative time string.
 */
export function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Truncate text to a maximum length with ellipsis.
 * @param {string} text - Input text.
 * @param {number} maxLength - Maximum character count.
 * @returns {string} Truncated text.
 */
export function truncateText(text, maxLength = 80) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Get file extension from filename.
 * @param {string} filename - File name.
 * @returns {string} Lowercase extension without dot.
 */
export function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase();
}
