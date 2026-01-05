import React, { useState } from 'react';
import FirestoreUpdater from '../components/FirestoreUpdater';
import QuestionUpdater from '../components/QuestionUpdater';
import { Database, HelpCircle } from 'lucide-react';

const DataUpdater = () => {
  const [activeTab, setActiveTab] = useState('tests');

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Database Management
          </h1>
          <p className="text-gray-600">
            Update and manage Firestore data structures
          </p>
        </div>
        
        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-white p-1 rounded-lg shadow-sm">
            <button
              onClick={() => setActiveTab('tests')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'tests'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Database className="w-4 h-4" />
              Test Data
            </button>
            <button
              onClick={() => setActiveTab('questions')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'questions'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              Question Data
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'tests' && <FirestoreUpdater />}
          {activeTab === 'questions' && <QuestionUpdater />}
        </div>
      </div>
    </div>
  );
};

export default DataUpdater;
