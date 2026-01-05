import React, { useState } from 'react';
import { updateOnlineTestData, updateOnlineTestWithCustomData, getCurrentTestData } from '../utils/updateFirestoreData.js';
import { RefreshCw, Database, CheckCircle, AlertCircle, Eye } from 'lucide-react';

const FirestoreUpdater = () => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [showCurrentData, setShowCurrentData] = useState(false);

  const handleUpdate = async () => {
    setIsUpdating(true);
    setUpdateStatus(null);
    
    try {
      const success = await updateOnlineTestData();
      
      if (success) {
        setUpdateStatus({
          type: 'success',
          message: 'Firestore document updated successfully!'
        });
      } else {
        setUpdateStatus({
          type: 'error',
          message: 'Failed to update Firestore document. Check console for details.'
        });
      }
    } catch (error) {
      setUpdateStatus({
        type: 'error',
        message: `Update failed: ${error.message}`
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleViewCurrentData = async () => {
    setIsViewing(true);
    
    try {
      const data = await getCurrentTestData();
      setCurrentData(data);
      setShowCurrentData(true);
    } catch (error) {
      setUpdateStatus({
        type: 'error',
        message: `Failed to fetch current data: ${error.message}`
      });
    } finally {
      setIsViewing(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    // Handle Firestore Timestamp objects
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleString();
    }
    
    // Handle regular Date objects or strings
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Database className="w-6 h-6 text-blue-600" />
          Firestore Data Updater
        </h2>
        <p className="text-gray-600">
          Update the data structure for <code className="bg-gray-100 px-2 py-1 rounded">/onlineTests/test2</code>
        </p>
      </div>

      <div className="space-y-4">
        {/* View Current Data Button */}
        <button
          onClick={handleViewCurrentData}
          disabled={isViewing}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isViewing ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
          {isViewing ? 'Loading...' : 'View Current Data'}
        </button>

        {/* Update Button */}
        <button
          onClick={handleUpdate}
          disabled={isUpdating}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isUpdating ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Database className="w-5 h-5" />
          )}
          {isUpdating ? 'Updating...' : 'Update Data Structure'}
        </button>

        {/* Status Message */}
        {updateStatus && (
          <div className={`p-4 rounded-lg flex items-center gap-2 ${
            updateStatus.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {updateStatus.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            {updateStatus.message}
          </div>
        )}

        {/* Current Data Display */}
        {showCurrentData && currentData && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Current Document Data:</h3>
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>Test Name:</strong> {currentData.testName || 'N/A'}
                </div>
                <div>
                  <strong>Duration:</strong> {currentData.duration || 0} minutes
                </div>
                <div>
                  <strong>Total Questions:</strong> {currentData.totalQuestions || 0}
                </div>
                <div>
                  <strong>Question Count:</strong> {currentData.questionCount || 0}
                </div>
                <div>
                  <strong>Total Marks:</strong> {currentData.totalMarks || 0}
                </div>
                <div>
                  <strong>Question IDs:</strong> {Array.isArray(currentData.questionIds) ? currentData.questionIds.length : 0} items
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <div>
                  <strong>Created At:</strong> {formatTimestamp(currentData.createdAt)}
                </div>
                <div>
                  <strong>Updated At:</strong> {formatTimestamp(currentData.updatedAt)}
                </div>
                <div>
                  <strong>Start Date:</strong> {formatTimestamp(currentData.startDate)}
                </div>
                <div>
                  <strong>End Date:</strong> {formatTimestamp(currentData.endDate)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Expected Changes Info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-lg font-semibold mb-3 text-blue-800">Expected Changes:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• <strong>totalMarks:</strong> Changed from empty string to number (0)</li>
            <li>• <strong>updatedAt:</strong> Set to current timestamp</li>
            <li>• <strong>questionIds:</strong> Ensured to be proper array</li>
            <li>• <strong>Timestamps:</strong> Properly formatted Firestore Timestamp objects</li>
            <li>• <strong>Data Types:</strong> All numeric fields are proper numbers</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FirestoreUpdater;
