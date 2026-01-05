import React, { useState, useEffect } from 'react'
import { Search, Eye, Trash2, Calendar, Clock, ClipboardList } from 'lucide-react'
import { useFirebase } from '../contexts/FirebaseContext'
import { useNavigate } from 'react-router-dom'
import { SkeletonTable } from '../components/Skeleton'
import toast from 'react-hot-toast'

const OnlineQuize = () => {
  const [quizResults, setQuizResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredResults, setFilteredResults] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(null)
  const navigate = useNavigate()

  const { getOnlineQuizResults, deleteQuizResult } = useFirebase()

  useEffect(() => {
    loadQuizResults()
  }, [])

  useEffect(() => {
    const filtered = quizResults.filter(result =>
      result.testName?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredResults(filtered)
  }, [searchTerm, quizResults])

  const loadQuizResults = async () => {
    try {
      setLoading(true)
      const results = await getOnlineQuizResults()
      setQuizResults(results)
      setFilteredResults(results)
    } catch (error) {
      console.error('Error loading quiz results:', error)
      toast.error('Error loading quiz results')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (result) => {
    setConfirmDelete(result)
  }

  const confirmDeleteAction = async () => {
    if (!confirmDelete) return
    try {
      await deleteQuizResult(confirmDelete.id)
      toast.success('Quiz result deleted successfully')
      await loadQuizResults()
    } catch (error) {
      console.error('Error deleting quiz result:', error)
      toast.error('Failed to delete quiz result')
    } finally {
      setConfirmDelete(null)
    }
  }

  const cancelDelete = () => {
    setConfirmDelete(null)
  }

  const handleTestNameClick = (testName) => {
    // Navigate to test details page with encoded test name
    navigate(`/online-quize/test/${encodeURIComponent(testName)}`)
  }

  const handleView = (result) => {
    // Navigate to view result details
    navigate(`/online-quize/view/${result.id}`, { state: { result } })
    toast.success('Loading quiz details...')
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'
    
    let dateObj
    // Handle Firestore Timestamp
    if (date.toDate) {
      dateObj = date.toDate()
    } else if (typeof date === 'string') {
      dateObj = new Date(date)
    } else {
      dateObj = new Date(date)
    }
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return 'Invalid Date'
    }
    
    return dateObj.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    })
  }

  const formatTime = (date) => {
    if (!date) return 'N/A'
    
    let dateObj
    // Handle Firestore Timestamp
    if (date.toDate) {
      dateObj = date.toDate()
    } else if (typeof date === 'string') {
      dateObj = new Date(date)
    } else {
      dateObj = new Date(date)
    }
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return 'Invalid Time'
    }
    
    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="p-6">
      {/* Header with Gradient Background */}
      <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-orange-500 rounded-xl p-8 mb-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <ClipboardList className="h-8 w-8 text-white" />
          <h1 className="text-3xl font-bold">Online Quiz Results</h1>
        </div>
        <p className="text-white/90 text-lg">Monitor quiz submissions and track student performance</p>
      </div>

      {/* Search */}
      <div className="card p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by test name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Quiz Results Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <SkeletonTable rows={8} columns={5} />
        ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Test Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Marks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredResults.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {searchTerm ? 'No quiz results found' : 'No quiz results yet'}
                    </h3>
                    <p className="text-gray-600">
                      {searchTerm ? 'Try adjusting your search criteria' : 'Quiz results will appear here when users submit online quizzes'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredResults.map((result) => (
                  <tr key={result.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ClipboardList className="h-5 w-5 text-blue-500 mr-3" />
                        <div>
                          <button
                            onClick={() => handleTestNameClick(result.testName)}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                          >
                            {result.testName || 'Unnamed Test'}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {formatDate(result.submittedDate || result.submitedDate)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {formatTime(result.submittedDate || result.submitedDate)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {result.totalMarks || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleDelete(result)}
                          className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={cancelDelete} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="text-lg font-semibold text-gray-900 mb-2">Delete Quiz Result?</div>
            <div className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete the quiz result for "{confirmDelete.testName}"? This action cannot be undone.
            </div>
            <div className="flex justify-end space-x-2">
              <button onClick={cancelDelete} className="btn-outline">Cancel</button>
              <button onClick={confirmDeleteAction} className="btn-danger">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OnlineQuize