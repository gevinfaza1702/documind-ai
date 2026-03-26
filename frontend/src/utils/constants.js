/* Application constants */

export const API_BASE_URL = '/api';

export const FILE_TYPE_ICONS = {
  pdf: '📄',
  docx: '📝',
  txt: '📃',
  pptx: '📊',
  md: '📋',
  html: '🌐',
  htm: '🌐',
};

export const FILE_TYPE_LABELS = {
  pdf: 'PDF Document',
  docx: 'Word Document',
  txt: 'Text File',
  pptx: 'PowerPoint',
  md: 'Markdown',
  html: 'HTML File',
  htm: 'HTML File',
};

export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt', 'pptx', 'md', 'html', 'htm'];
export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const THINKING_PHASES = [
  'Searching documents...',
  'Analyzing relevant passages...',
  'Re-ranking with hybrid search...',
  'Generating answer...',
];

export const DEFAULT_TOP_K = 5;
