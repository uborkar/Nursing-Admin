import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useFirebase } from '../contexts/FirebaseContext'
import {
  ArrowLeft,
  Save,
  Clock,
  FileText,
  Users,
  Settings
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const AddOnlineTest = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editTestId, setEditTestId] = useState(null)
  const [formData, setFormData] = useState({
    testName: '',
    startDateTime: '',
    endDateTime: '',
    duration: '60 min', // default duration in text format
    totalMarks: 0,
    totalQuestions: 0
  })

  const { addOnlineTest, getOnlineTests, updateDocument } = useFirebase()

  // Check if we're in edit mode and load test data
  useEffect(() => {
    const editId = searchParams.get('edit')
    const testName = searchParams.get('testName')

    if (editId) {
      setIsEditMode(true)
      setEditTestId(editId)
      loadTestData(editId, testName)
    }
  }, [searchParams])

  const loadTestData = async (testId, testName) => {
    try {
      setLoading(true)
      const tests = await getOnlineTests()
      const test = tests.find(t => t.id === testId)

      if (test) {
        // Helper function to format datetime for datetime-local input
        const formatDateTimeForInput = (dateValue) => {
          if (!dateValue) return ''
          try {
            let date
            if (dateValue.toDate && typeof dateValue.toDate === 'function') {
              date = dateValue.toDate()
            } else {
              date = new Date(dateValue)
            }
            // Format as YYYY-MM-DDTHH:MM for datetime-local input
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            const hours = String(date.getHours()).padStart(2, '0')
            const minutes = String(date.getMinutes()).padStart(2, '0')
            return `${year}-${month}-${day}T${hours}:${minutes}`
          } catch (error) {
            return ''
          }
        }

        setFormData({
          testName: test.testName || testName || '',
          startDateTime: formatDateTimeForInput(test.startDate),
          endDateTime: formatDateTimeForInput(test.endDate),
          duration: test.duration ? `${test.duration} min` : '60 min',
          totalMarks: test.totalMarks || 0,
          totalQuestions: test.totalQuestions || 0
        })
      } else {
        toast.error('Test not found')
        navigate('/home?tab=online')
      }
    } catch (error) {
      console.error('Error loading test data:', error)
      toast.error('Failed to load test data')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Helper function to parse duration from text input
  const parseDuration = (durationText) => {
    if (!durationText) return 60 // default to 60 minutes

    // Extract numbers from the text
    const match = durationText.toString().match(/\d+/)
    if (match) {
      return parseInt(match[0])
    }

    return 60 // default to 60 if no number found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.testName.trim()) {
      toast.error('Please enter a test name')
      return
    }

    if (!formData.startDateTime || !formData.endDateTime) {
      toast.error('Please enter start and end date/time')
      return
    }

    if (!formData.duration) {
      toast.error('Please enter test duration')
      return
    }

    try {
      setLoading(true)

      // Convert datetime-local input to Date objects
      const startDateTime = new Date(formData.startDateTime)
      const endDateTime = new Date(formData.endDateTime)

      // Parse duration from text input
      const durationInMinutes = parseDuration(formData.duration)

      const testData = {
        testName: formData.testName,
        startDate: startDateTime,
        endDate: endDateTime,
        duration: durationInMinutes,
        totalMarks: parseInt(formData.totalMarks) || 0,
        totalQuestions: parseInt(formData.totalQuestions) || 0,
        questionIds: [],
        updatedAt: new Date()
      }

      if (isEditMode && editTestId) {
        // Update existing test
        await updateDocument('onlineTests', editTestId, testData)
        toast.success('Online test updated successfully!')
        navigate('/home?tab=online')
      } else {
        // Create new test
        testData.createdAt = new Date()

        const testId = await addOnlineTest(testData)
        toast.success('Online test created successfully!')
        navigate(`/add-questions/${testId}?testName=${encodeURIComponent(formData.testName)}&from=online`)
      }
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} online test:`, error)
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} online test`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/home?tab=online')}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? 'Edit Online Test' : 'Create Online Test'}
            </h1>
            <p className="text-gray-600">
              {isEditMode ? 'Update test details and settings' : 'Set up a new online examination'}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Test Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Test Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Test Name *
                </label>
                <input
                  type="text"
                  name="testName"
                  value={formData.testName}
                  onChange={handleInputChange}
                  className="input w-full"
                  placeholder="Enter test name..."
                  required
                />
              </div>

              {/* Start Date & Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date & Time *
                </label>
                <input
                  type="datetime-local"
                  name="startDateTime"
                  value={formData.startDateTime}
                  onChange={handleInputChange}
                  className="input w-full"
                  required
                />
              </div>

              {/* End Date & Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date & Time *
                </label>
                <input
                  type="datetime-local"
                  name="endDateTime"
                  value={formData.endDateTime}
                  onChange={handleInputChange}
                  className="input w-full"
                  required
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="h-4 w-4 inline mr-1" />
                  Test Duration *
                </label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="input w-full"
                  placeholder="e.g., 30 min, 60 min, 90 min"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter duration in minutes (e.g., "30 min", "60 min", "90 min")
                </p>
              </div>


              {/* Total Questions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Questions
                </label>
                <input
                  type="number"
                  name="totalQuestions"
                  value={formData.totalQuestions}
                  onChange={handleInputChange}
                  className="input w-full"
                  min="0"
                  max="100"
                />
              </div>

              {/* Total Marks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Marks
                </label>
                <input
                  type="number"
                  name="totalMarks"
                  value={formData.totalMarks}
                  onChange={handleInputChange}
                  className="input w-full"
                  min="0"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/home?tab=online')}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="small" />
                    {isEditMode ? 'Updating Test...' : 'Creating Test...'}
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5 mr-2" />
                    {isEditMode ? 'Update Test' : 'Create Test'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddOnlineTest