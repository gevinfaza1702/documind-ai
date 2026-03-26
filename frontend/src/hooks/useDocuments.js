/* Documents hook — manages document upload, listing, and deletion */

import { useState, useCallback, useEffect } from 'react';
import { uploadDocument, listDocuments, deleteDocument } from '../services/api';

export function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await listDocuments();
      setDocuments(response.documents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const upload = useCallback(async (file, apiKey = null) => {
    setIsUploading(true);
    setUploadProgress(10);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 15, 85));
      }, 500);

      const result = await uploadDocument(file, apiKey);

      clearInterval(progressInterval);
      setUploadProgress(100);

      setDocuments((prev) => [result, ...prev]);
      
      // Trigger analytics update
      window.dispatchEvent(new Event('documind-stats-update'));

      setTimeout(() => {
        setUploadProgress(0);
        setIsUploading(false);
      }, 1000);

      return result;
    } catch (err) {
      setError(err.message);
      setUploadProgress(0);
      setIsUploading(false);
      throw err;
    }
  }, []);

  const remove = useCallback(async (docId) => {
    setError(null);
    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((doc) => doc.document_id !== docId));
      window.dispatchEvent(new Event('documind-stats-update'));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Fetch documents on mount
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    isLoading,
    isUploading,
    uploadProgress,
    error,
    upload,
    remove,
    refresh: fetchDocuments,
  };
}
