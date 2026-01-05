import React, { useState, useEffect } from 'react';
import { 
  updateQuestion1Data, 
  getAllQuestions, 
  batchUpdateAllQuestions, 
  getQuestion,
  updateSingleQuestion 
} from '../utils/updateQuestionData.js';
import { RefreshCw, Database, CheckCircle, AlertCircle, Eye, Edit3, Save } from 'lucide-react';

const QuestionUpdater = () => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [testId, setTestId] = useState('test2');

  const handleLoadQuestions = async () => {
    setIsLoading(true);
    setUpdateStatus(null);
    
    try {
      const questionsData = await getAllQuestions(testId);
      setQuestions(questionsData);
      
      if (questionsData.length > 0) {
        setUpdateStatus({
          type: 'success',
          message: `Loaded ${questionsData.length} questions successfully!`
        });
      } else {
        setUpdateStatus({
          type: 'error',
          message: 'No questions found in the specified test.'
        });
      }
    } catch (error) {
      setUpdateStatus({
        type: 'error',
        message: `Failed to load questions: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateQuestion1 = async () => {
    setIsUpdating(true);
    setUpdateStatus(null);
    
    try {
      const success = await updateQuestion1Data(testId);
      
      if (success) {
        setUpdateStatus({
          type: 'success',
          message: 'Question 1 updated successfully!'
        });
        // Reload questions to show updated data
        await handleLoadQuestions();
      } else {
        setUpdateStatus({
          type: 'error',
          message: 'Failed to update Question 1. Check console for details.'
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

  const handleBatchUpdate = async () => {
    setIsUpdating(true);
    setUpdateStatus(null);
    
    try {
      const success = await batchUpdateAllQuestions(testId);
      
      if (success) {
        setUpdateStatus({
          type: 'success',
          message: 'All questions updated successfully!'
        });
        // Reload questions to show updated data
        await handleLoadQuestions();
      } else {
        setUpdateStatus({
          type: 'error',
          message: 'Failed to batch update questions. Check console for details.'
        });
      }
    } catch (error) {
      setUpdateStatus({
        type: 'error',
        message: `Batch update failed: ${error.message}`
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEditQuestion = (question) => {
    setEditingQuestion({ ...question });
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion) return;
    
    setIsUpdating(true);
    
    try {
      const success = await updateSingleQuestion(testId, editingQuestion.id, {
        questionName: editingQuestion.questionName,
        explanation: editingQuestion.explanation,
        optionA: editingQuestion.optionA,
        optionB: editingQuestion.optionB,
        optionC: editingQuestion.optionC,
        optionD: editingQuestion.optionD
      });
      
      if (success) {
        setUpdateStatus({
          type: 'success',
          message: `Question ${editingQuestion.id} updated successfully!`
        });
        setEditingQuestion(null);
        await handleLoadQuestions();
      } else {
        setUpdateStatus({
          type: 'error',
          message: 'Failed to update question.'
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

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleString();
    }
    
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Database className="w-6 h-6 text-blue-600" />
          Question Data Updater
        </h2>
        <p className="text-gray-600">
          Update question data structure in <code className="bg-gray-100 px-2 py-1 rounded">/onlineTests/{testId}/questionSet/</code>
        </p>
      </div>

      {/* Test ID Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Test ID:
        </label>
        <input
          type="text"
          value={testId}
          onChange={(e) => setTestId(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., test2"
        />
      </div>

      <div className="space-y-4 mb-6">
        {/* Load Questions Button */}
        <button
          onClick={handleLoadQuestions}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
          {isLoading ? 'Loading...' : 'Load Questions'}
        </button>

        {/* Update Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleUpdateQuestion1}
            disabled={isUpdating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            Update Question 1
          </button>

          <button
            onClick={handleBatchUpdate}
            disabled={isUpdating}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            Batch Update All Questions
          </button>
        </div>
      </div>

      {/* Status Message */}
      {updateStatus && (
        <div className={`p-4 rounded-lg flex items-center gap-2 mb-6 ${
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

      {/* Questions List */}
      {questions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Questions in {testId}:</h3>
          <div className="space-y-4">
            {questions.map((question) => (
              <div key={question.id} className="p-4 bg-gray-50 rounded-lg border">
                {editingQuestion && editingQuestion.id === question.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Question Name:
                      </label>
                      <input
                        type="text"
                        value={editingQuestion.questionName || ''}
                        onChange={(e) => setEditingQuestion({
                          ...editingQuestion,
                          questionName: e.target.value
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Explanation:
                      </label>
                      <textarea
                        value={editingQuestion.explanation || ''}
                        onChange={(e) => setEditingQuestion({
                          ...editingQuestion,
                          explanation: e.target.value
                        })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                      {['A', 'B', 'C', 'D'].map((option) => (
                        <label key={option} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={editingQuestion[`option${option}`] || false}
                            onChange={(e) => setEditingQuestion({
                              ...editingQuestion,
                              [`option${option}`]: e.target.checked
                            })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium">Option {option}</span>
                        </label>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveQuestion}
                        disabled={isUpdating}
                        className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        Save
                      </button>
                      <button
                        onClick={() => setEditingQuestion(null)}
                        className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-lg text-gray-800">
                        {question.id}
                      </h4>
                      <button
                        onClick={() => handleEditQuestion(question)}
                        className="flex items-center gap-1 px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Question Name:</strong> {question.questionName || 'Empty'}
                      </div>
                      <div>
                        <strong>Explanation:</strong> {question.explanation || 'Empty'}
                      </div>
                      <div>
                        <strong>Option A:</strong> {question.optionA ? '✅ True' : '❌ False'}
                      </div>
                      <div>
                        <strong>Option B:</strong> {question.optionB ? '✅ True' : '❌ False'}
                      </div>
                      <div>
                        <strong>Option C:</strong> {question.optionC ? '✅ True' : '❌ False'}
                      </div>
                      <div>
                        <strong>Option D:</strong> {question.optionD ? '✅ True' : '❌ False'}
                      </div>
                    </div>
                    
                    {question.updatedAt && (
                      <div className="mt-2 text-xs text-gray-500">
                        Last updated: {formatTimestamp(question.updatedAt)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expected Changes Info */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold mb-3 text-blue-800">Expected Changes:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>explanation:</strong> Changed from empty string to meaningful text</li>
          <li>• <strong>questionName:</strong> Changed from empty string to descriptive name</li>
          <li>• <strong>Options A-D:</strong> Ensured proper boolean values (true/false)</li>
          <li>• <strong>updatedAt:</strong> Added timestamp for tracking updates</li>
          <li>• <strong>Data Types:</strong> All fields have proper data types</li>
        </ul>
      </div>
    </div>
  );
};

export default QuestionUpdater;
