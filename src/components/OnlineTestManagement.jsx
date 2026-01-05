import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText, Eye, Edit, Trash2, Clock } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { useDialog } from '../components/DialogProvider';
import { SkeletonTable } from './Skeleton';

const OnlineTestManagement = () => {
  const navigate = useNavigate();
  const { getOnlineTests, addOnlineTest, deleteTest } = useFirebase();
  const dialog = useDialog();
  const hasShownExpiredNotification = useRef(false);

  const [allTests, setAllTests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('current'); // 'current' or 'old'

  // Form modal state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    testName: '',
    startDate: '',
    endDate: '',
    duration: 60,
    totalMarks: '',
    questionIds: []
  });

  // Helper function to format dates for URL parameters
  const formatDateForUrl = (dateValue) => {
    if (!dateValue) return ''
    try {
      let date
      if (dateValue instanceof Date) {
        date = dateValue
      } else if (dateValue.toDate && typeof dateValue.toDate === 'function') {
        date = dateValue.toDate()
      } else {
        date = new Date(dateValue)
      }

      if (isNaN(date.getTime())) return ''

      // Format as YYYY-MM-DD for HTML date input
      return date.toISOString().split('T')[0]
    } catch (error) {
      console.error('Error formatting date for URL:', error)
      return ''
    }
  }

  // Safely construct a Date from date and time strings (supports yyyy-mm-dd and dd-mm-yyyy)
  const makeDateFromParts = (dateStr, timeStr) => {
    if (!dateStr) return new Date('invalid');
    let y, m, d;
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      // yyyy-mm-dd (HTML date value)
      [y, m, d] = dateStr.split('-').map((v) => parseInt(v, 10));
    } else if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) {
      // dd-mm-yyyy (placeholder/localized)
      const [dd, mm, yyyy] = dateStr.split('-').map((v) => parseInt(v, 10));
      y = yyyy; m = mm; d = dd;
    } else {
      // Fallback to native parsing
      return new Date(dateStr);
    }

    let hours = 0, minutes = 0;
    if (timeStr && /^\d{2}:\d{2}(:\d{2})?$/.test(timeStr)) {
      const parts = timeStr.split(':').map((v) => parseInt(v, 10));
      hours = parts[0] || 0; minutes = parts[1] || 0;
    }
    // Months are 0-based
    return new Date(y, (m || 1) - 1, d || 1, hours, minutes, 0, 0);
  };

  // Compute duration in minutes based ONLY on startTime and endTime (same day only)
  const computeDurationMinutes = (data) => {
    try {
      const { startTime, endTime } = data;
      if (!startTime || !endTime) return NaN;

      const parseToMinutes = (t) => {
        if (!/^\d{1,2}:\d{2}(\s?(AM|PM))?$/i.test(t)) return NaN;

        // Handle both 12-hour and 24-hour formats
        let [time, period] = t.split(/\s+/);
        let [hours, minutes] = time.split(':').map(num => parseInt(num, 10));

        // Convert 12-hour to 24-hour format if period exists
        if (period) {
          period = period.toUpperCase();
          if (period === 'PM' && hours !== 12) {
            hours += 12;
          } else if (period === 'AM' && hours === 12) {
            hours = 0;
          }
        }

        return (hours * 60) + (minutes || 0);
      };

      const startMin = parseToMinutes(startTime);
      const endMin = parseToMinutes(endTime);
      if (isNaN(startMin) || isNaN(endMin)) return NaN;

      // Only calculate difference within same day - no cross-day calculation
      if (endMin <= startMin) {
        return NaN; // Invalid: end time must be after start time on same day
      }

      return endMin - startMin;
    } catch (err) {
      return NaN;
    }
  };

  useEffect(() => {
    loadOnlineTests();
  }, []);

  const loadOnlineTests = async () => {
    try {
      setLoading(true);

      // Load online tests from /onlineTests collection
      const onlineTestsData = await getOnlineTests();
      setAllTests(onlineTestsData);

    } catch (error) {
      console.error('Error loading online tests:', error);
      setAllTests([]);
    } finally {
      setLoading(false);
    }
  };



  // Helper function to check if a test is old (end date has passed)
  const isTestOld = (test) => {
    if (!test.endDate) return false;
    try {
      const endDate = test.endDate.toDate ? test.endDate.toDate() : new Date(test.endDate);
      const now = new Date();
      // Set time to end of day for end date comparison
      now.setHours(23, 59, 59, 999);
      return endDate < now;
    } catch (error) {
      return false;
    }
  };

  const filteredTests = allTests
    .filter(test =>
      test.testName.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(test => {
      // Filter based on active tab
      if (activeTab === 'current') {
        return !isTestOld(test); // Show only current/future tests
      } else {
        return isTestOld(test); // Show only old tests
      }
    })
    .sort((a, b) => {
      const getMillis = (d) => {
        if (!d) return 0;
        // Firestore Timestamp
        if (d.toDate && typeof d.toDate === 'function') return d.toDate().getTime();
        // Native Date
        if (d instanceof Date) return d.getTime();
        // Strings
        if (typeof d === 'string') {
          // Try standard parsing
          let date = new Date(d);
          if (!isNaN(date.getTime())) return date.getTime();

          // Try parsing dd/mm/yyyy or dd-mm-yyyy
          const parts = d.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
          if (parts) {
            // parts[1] is day, parts[2] is month, parts[3] is year
            date = new Date(parts[3], parts[2] - 1, parts[1]);
            if (!isNaN(date.getTime())) return date.getTime();
          }
        }
        return 0;
      };

      const timeA = getMillis(a.startDate);
      const timeB = getMillis(b.startDate);

      // Sort Ascending (Oldest first)
      return timeA - timeB;
    });

  const handleCreateNewTest = () => {
    setShowCreateForm(true);
  };

  // Helper function to parse duration from input
  const parseDuration = (durationValue) => {
    const num = parseInt(durationValue);
    return isNaN(num) ? 60 : num;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.testName.trim() || !formData.startDate || !formData.endDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (!formData.duration) {
      toast.error('Please enter test duration');
      return;
    }

    try {
      setLoading(true);

      // Create date objects from date inputs
      const startDateTime = new Date(formData.startDate);
      const endDateTime = new Date(formData.endDate);

      // Parse duration from text input
      const durationInMinutes = parseDuration(formData.duration);

      // Create online test data matching exact Firestore structure
      const now = new Date();
      const testData = {
        testName: formData.testName,
        startDate: startDateTime,
        endDate: endDateTime,
        duration: durationInMinutes,
        totalMarks: formData.totalMarks || "",
        totalQuestions: 0,
        questionIds: [],
        createdAt: now,
        updatedAt: now
      };

      // Add online test to Firestore with toast feedback
      const creating = addOnlineTest(testData)
      await toast.promise(creating, {
        loading: 'Creating online test...',
        success: `Online test "${formData.testName}" created successfully!`,
        error: (e) => `Failed to create test: ${e?.message || 'Unknown error'}`
      })

      // Close the form and reset
      handleCloseForm();

      // Reload tests to show the new one
      await loadOnlineTests();
      // Optional guidance toast
      toast.success('You can now add questions to this online test.');
    } catch (error) {
      console.error('❌ Error creating online test:', error);
      toast.error(`Failed to create test: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseForm = () => {
    setShowCreateForm(false);
    setFormData({
      testName: '',
      startDate: '',
      endDate: '',
      duration: 60,
      totalMarks: '',
      questionIds: []
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteTest = async (test) => {
    const confirmMessage = `Are you sure you want to delete "${test.testName}" ? This will permanently delete the test and all associated questions.`;
    const ok = await dialog.confirm({ title: 'Delete Test', message: confirmMessage, confirmText: 'Yes, Delete', tone: 'danger' });
    if (ok) {
      try {
        setLoading(true);
        console.log('🗑️ Deleting online test:', test);

        // Delete the test from Firestore /onlineTests collection
        await deleteTest(test.id);

        // Reload tests to reflect the deletion
        await loadOnlineTests();

        toast.success(`Online test "${test.testName}" has been deleted successfully.`);
      } catch (error) {
        console.error('❌ Error deleting online test:', error);
        toast.error(`Failed to delete test: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">Online Tests Management</h1>
          </div>
          <p className="text-gray-600">
            Manage all online tests across all content
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab(activeTab === 'current' ? 'old' : 'current')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${activeTab === 'old'
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
          >
            {activeTab === 'old' ? 'Show Current Tests' : 'Old Tests'}
          </button>
          <button
            onClick={handleCreateNewTest}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create New Test
          </button>
        </div>
      </div>


      {/* Search Bar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search tests by name or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Tests List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {activeTab === 'current' ? 'Current Tests' : 'Old Tests'} ({filteredTests.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <SkeletonTable rows={5} columns={8} />
          </div>
        ) : filteredTests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-gray-600 uppercase text-sm">Test Name</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Questions</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Start Date</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">End Date</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Duration</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Total Marks</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Add Questions</th>
                  <th className="text-center py-4 px-6 font-medium text-gray-600 uppercase text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests.map((test) => (
                  <tr key={test.id} className="border-b border-gray-100 hover:bg-gray-50">
                    {/* Test Name */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <FileText className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{test.testName}</div>
                          <div className="text-sm text-gray-500">
                            Created: {test.createdAt ? new Date(test.createdAt.toDate ? test.createdAt.toDate() : test.createdAt).toLocaleDateString() : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Questions Count */}
                    <td className="py-4 px-6 text-center">
                      <span className="font-medium text-blue-600">{test.totalQuestions || test.questionCount || 0}</span>
                    </td>

                    {/* Start Date */}
                    <td className="py-4 px-6 text-center">
                      <div className="text-sm text-gray-600">
                        {test.startDate ? new Date(test.startDate.toDate ? test.startDate.toDate() : test.startDate).toLocaleString() : 'N/A'}
                      </div>
                    </td>

                    {/* End Date */}
                    <td className="py-4 px-6 text-center">
                      <div className="text-sm text-gray-600">
                        {test.endDate ? new Date(test.endDate.toDate ? test.endDate.toDate() : test.endDate).toLocaleString() : 'N/A'}
                      </div>
                    </td>

                    {/* Duration */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <Clock className="w-4 h-4 text-green-500" />
                        <span className="font-medium text-green-600">
                          {test.duration ? `${test.duration} min` : '60 min'}
                        </span>
                      </div>
                    </td>

                    {/* Total Marks */}
                    <td className="py-4 px-6 text-center">
                      <span className="font-medium text-green-600">
                        {test.totalMarks || (test.totalQuestions ? test.totalQuestions * 4 : (test.questionCount ? test.questionCount * 4 : 0))}
                      </span>
                    </td>

                    {/* Add Questions */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => navigate(`/ add - questions / ${test.id} ? testName = ${encodeURIComponent(test.testName)
                          }& from=online`)}
                        className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors"
                        title="Add Questions"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => navigate(`/online-test-questions/${test.id}?testName=${encodeURIComponent(test.testName)}&from=online`)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="View Questions"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/online-test-edit/${test.id}`)}
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                          title="Edit Test"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTest(test)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          title="Delete Test"
                          disabled={loading}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? `No tests match "${searchTerm}".Try a different search term.`
                : 'Get started by creating your first online test'
              }
            </p>
            <button
              onClick={handleCreateNewTest}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create First Test
            </button>
          </div>
        )}
      </div>

      {/* Create Test Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Create New Online Test</h2>
              <button
                onClick={handleCloseForm}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label htmlFor="testName" className="block text-sm font-medium text-gray-700 mb-1">
                  Test Name *
                </label>
                <input
                  type="text"
                  id="testName"
                  name="testName"
                  value={formData.testName}
                  onChange={handleInputChange}
                  placeholder="Enter test name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>


              {/* Start/End Date Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                  Test Duration (minutes) *
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="e.g., 30, 60, 90"
                  min="1"
                  max="500"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter duration in minutes (e.g., 30, 60, 90)
                </p>
              </div>


              <div>
                <label htmlFor="totalMarks" className="block text-sm font-medium text-gray-700 mb-1">
                  Total Marks
                </label>
                <input
                  type="text"
                  id="totalMarks"
                  name="totalMarks"
                  value={formData.totalMarks}
                  onChange={handleInputChange}
                  placeholder="e.g., 20 or leave empty"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:bg-green-400 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnlineTestManagement;
