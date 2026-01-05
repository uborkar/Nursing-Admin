// Component to fix questionType for questions with null questionImageURL
import React, { useState } from 'react'
import { useFirebase } from '../contexts/FirebaseContext'

const FixQuestionTypesButton = ({ contentId = null }) => {
  const { fixQuestionTypesForNullImages } = useFirebase()
  const [isFixing, setIsFixing] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleFix = async () => {
    if (!window.confirm(
      contentId 
        ? `Are you sure you want to fix question types for ${contentId}?`
        : 'Are you sure you want to fix question types for ALL categories? This will update all questions where questionImageURL is null and questionType is "image".'
    )) {
      return
    }

    setIsFixing(true)
    setError(null)
    setResults(null)

    try {
      const fixResults = await fixQuestionTypesForNullImages(contentId)
      setResults(fixResults)
      console.log('✅ Fix completed:', fixResults)
    } catch (err) {
      console.error('❌ Error during fix:', err)
      setError(err.message)
    } finally {
      setIsFixing(false)
    }
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', margin: '20px 0' }}>
      <h3>Fix Question Types</h3>
      <p style={{ color: '#666', fontSize: '14px' }}>
        This will change <code>questionType</code> from <code>"image"</code> to <code>"text"</code> 
        for all questions where <code>questionImageURL</code> is <code>null</code>.
      </p>
      
      {contentId && (
        <p style={{ color: '#0066cc', fontSize: '14px' }}>
          <strong>Target:</strong> {contentId}
        </p>
      )}
      
      <button
        onClick={handleFix}
        disabled={isFixing}
        style={{
          padding: '10px 20px',
          backgroundColor: isFixing ? '#ccc' : '#0066cc',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: isFixing ? 'not-allowed' : 'pointer',
          fontSize: '16px',
          fontWeight: 'bold'
        }}
      >
        {isFixing ? 'Fixing...' : contentId ? `Fix ${contentId}` : 'Fix All Categories'}
      </button>

      {isFixing && (
        <div style={{ marginTop: '15px', color: '#0066cc' }}>
          <p>⏳ Processing... Please wait. Check console for progress.</p>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#ffebee', borderRadius: '4px' }}>
          <p style={{ color: '#c62828', margin: 0 }}>
            <strong>❌ Error:</strong> {error}
          </p>
        </div>
      )}

      {results && (
        <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#2e7d32' }}>✅ Fix Completed!</h4>
          <div style={{ fontSize: '14px', color: '#1b5e20' }}>
            <p><strong>Total Questions Checked:</strong> {results.totalChecked}</p>
            <p><strong>Total Questions Fixed:</strong> {results.totalFixed}</p>
            
            {results.details.length > 0 && (
              <details style={{ marginTop: '10px' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  View Details ({results.details.length} items)
                </summary>
                <div style={{ maxHeight: '300px', overflowY: 'auto', marginTop: '10px' }}>
                  {results.details.map((detail, index) => (
                    <div key={index} style={{ 
                      padding: '5px', 
                      borderBottom: '1px solid #c8e6c9',
                      fontSize: '12px'
                    }}>
                      {detail.status === 'fixed' ? (
                        <span>
                          ✅ Fixed: {detail.contentId}/{detail.testId}/{detail.questionId}
                        </span>
                      ) : (
                        <span style={{ color: '#c62828' }}>
                          ❌ Error in {detail.contentId}: {detail.error}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default FixQuestionTypesButton
