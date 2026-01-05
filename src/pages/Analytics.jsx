import React, { useState, useEffect } from 'react'
import { useFirebase } from '../contexts/FirebaseContext'
import { 
  BarChart2, 
  TrendingUp, 
  Users, 
  Award,
  Calendar,
  Target
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30') // days
  
  const { getAnalytics } = useFirebase()

  useEffect(() => {
    loadAnalytics()
  }, [timeRange])

  const loadAnalytics = async () => {
    try {
      const data = await getAnalytics()
      
      // Filter data based on time range
      const cutoffDate = Date.now() - (parseInt(timeRange) * 24 * 60 * 60 * 1000)
      const filteredResults = data.results.filter(r => 
        r.completedAt && r.completedAt > cutoffDate
      )
      
      setAnalytics({
        ...data,
        filteredResults
      })
    } catch (error) {
      console.error('Error loading analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  const { filteredResults, categories, users, questions } = analytics

  // Calculate performance metrics
  const performanceMetrics = {
    totalExams: filteredResults.length,
    averageScore: filteredResults.length > 0 
      ? Math.round(filteredResults.reduce((sum, r) => sum + (r.score || 0), 0) / filteredResults.length)
      : 0,
    passRate: filteredResults.length > 0
      ? Math.round((filteredResults.filter(r => (r.score || 0) >= 60).length / filteredResults.length) * 100)
      : 0,
    activeUsers: new Set(filteredResults.map(r => r.userId)).size
  }

  // Score distribution
  const scoreRanges = {
    'Excellent (90-100)': 0,
    'Good (80-89)': 0,
    'Average (70-79)': 0,
    'Below Average (60-69)': 0,
    'Poor (0-59)': 0
  }

  filteredResults.forEach(result => {
    const score = result.score || 0
    if (score >= 90) scoreRanges['Excellent (90-100)']++
    else if (score >= 80) scoreRanges['Good (80-89)']++
    else if (score >= 70) scoreRanges['Average (70-79)']++
    else if (score >= 60) scoreRanges['Below Average (60-69)']++
    else scoreRanges['Poor (0-59)']++
  })

  // Category performance
  const categoryPerformance = {}
  filteredResults.forEach(result => {
    if (result.category) {
      const categoryName = categories.find(c => c.id === result.category)?.name || 'Unknown'
      if (!categoryPerformance[categoryName]) {
        categoryPerformance[categoryName] = { total: 0, sum: 0, count: 0 }
      }
      categoryPerformance[categoryName].sum += result.score || 0
      categoryPerformance[categoryName].count++
    }
  })

  // Calculate category averages
  Object.keys(categoryPerformance).forEach(category => {
    const data = categoryPerformance[category]
    data.average = Math.round(data.sum / data.count)
  })

  const topCategories = Object.entries(categoryPerformance)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-sm text-gray-600">
            Analyze user performance and app usage
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="form-select"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <BarChart2 className="h-6 w-6 text-primary-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Exams
                  </dt>
                  <dd className="text-3xl font-bold text-gray-900">
                    {performanceMetrics.totalExams}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                  <Award className="h-6 w-6 text-success-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Average Score
                  </dt>
                  <dd className="text-3xl font-bold text-gray-900">
                    {performanceMetrics.averageScore}%
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
                  <Target className="h-6 w-6 text-warning-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pass Rate
                  </dt>
                  <dd className="text-3xl font-bold text-gray-900">
                    {performanceMetrics.passRate}%
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-danger-100 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-danger-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Active Users
                  </dt>
                  <dd className="text-3xl font-bold text-gray-900">
                    {performanceMetrics.activeUsers}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
              Score Distribution
            </h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {Object.entries(scoreRanges).map(([range, count]) => {
                const percentage = filteredResults.length > 0 
                  ? Math.round((count / filteredResults.length) * 100)
                  : 0
                
                const colors = {
                  'Excellent (90-100)': 'bg-success-600',
                  'Good (80-89)': 'bg-primary-600',
                  'Average (70-79)': 'bg-warning-600',
                  'Below Average (60-69)': 'bg-orange-600',
                  'Poor (0-59)': 'bg-danger-600'
                }
                
                return (
                  <div key={range} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <span className="text-sm font-medium text-gray-700 w-32">
                        {range}
                      </span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${colors[range]}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="ml-4 text-sm font-medium text-gray-900">
                      {count} ({percentage}%)
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Category Performance */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <BarChart2 className="h-5 w-5 mr-2 text-success-600" />
              Category Performance
            </h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {topCategories.length > 0 ? (
                topCategories.map((category, index) => (
                  <div key={category.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center justify-center w-6 h-6 bg-primary-100 text-primary-600 rounded-full text-sm font-medium">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="font-medium text-gray-900">{category.name}</h4>
                        <p className="text-sm text-gray-600">{category.count} attempts</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">
                        {category.average}%
                      </div>
                      <div className="text-xs text-gray-500">avg score</div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  No exam data available for the selected time period.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-warning-600" />
            Overview Statistics
          </h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600 mb-1">
                {analytics.totalQuestions}
              </div>
              <div className="text-sm text-gray-600">Total Questions</div>
            </div>
            
            <div className="text-center p-4 bg-success-50 rounded-lg">
              <div className="text-2xl font-bold text-success-600 mb-1">
                {analytics.totalCategories}
              </div>
              <div className="text-sm text-gray-600">Categories</div>
            </div>
            
            <div className="text-center p-4 bg-warning-50 rounded-lg">
              <div className="text-2xl font-bold text-warning-600 mb-1">
                {analytics.totalUsers}
              </div>
              <div className="text-sm text-gray-600">Registered Users</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
