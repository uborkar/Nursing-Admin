// Page to fix questionType for questions with null questionImageURL
import React, { useState } from 'react'
import FixQuestionTypesButton from '../components/FixQuestionTypesButton'

const FixQuestionTypesPage = () => {
  const [specificContentId, setSpecificContentId] = useState('')

  return (
    <div style={{ 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#333', marginBottom: '10px' }}>
        Fix Question Types Utility
      </h1>
      <p style={{ color: '#666', fontSize: '16px', marginBottom: '30px' }}>
        This utility fixes questions where <code>questionImageURL</code> is <code>null</code> 
        but <code>questionType</code> is set to <code>"image"</code>. It will change the 
        <code>questionType</code> to <code>"text"</code> for these questions.
      </p>

      <div style={{ 
        backgroundColor: '#fff3cd', 
        border: '1px solid #ffc107',
        borderRadius: '8px',
        padding: '15px',
        marginBottom: '30px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#856404' }}>⚠️ Important Notes:</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', color: '#856404' }}>
          <li>This operation will update your Firestore database</li>
          <li>All changes are logged to the console</li>
          <li>The operation uses batch writes for efficiency</li>
          <li>You can fix all categories or a specific one</li>
        </ul>
      </div>

      {/* Fix All Categories */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: '#333', fontSize: '20px', marginBottom: '15px' }}>
          Option 1: Fix All Categories
        </h2>
        <FixQuestionTypesButton />
      </div>

      {/* Fix Specific Category */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: '#333', fontSize: '20px', marginBottom: '15px' }}>
          Option 2: Fix Specific Category
        </h2>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Enter Category ID (e.g., mainCategory_26):
          </label>
          <input
            type="text"
            value={specificContentId}
            onChange={(e) => setSpecificContentId(e.target.value)}
            placeholder="mainCategory_26"
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          />
        </div>
        {specificContentId && (
          <FixQuestionTypesButton contentId={specificContentId} />
        )}
      </div>

      {/* Instructions */}
      <div style={{ 
        backgroundColor: '#e3f2fd', 
        border: '1px solid #2196f3',
        borderRadius: '8px',
        padding: '15px',
        marginTop: '30px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#0d47a1' }}>📖 How to Use:</h3>
        <ol style={{ margin: 0, paddingLeft: '20px', color: '#0d47a1' }}>
          <li>Choose whether to fix all categories or a specific one</li>
          <li>If fixing a specific category, enter its ID (e.g., mainCategory_26)</li>
          <li>Click the "Fix" button</li>
          <li>Confirm the action in the popup dialog</li>
          <li>Wait for the process to complete (check console for progress)</li>
          <li>Review the results displayed on the page</li>
        </ol>
      </div>

      {/* Console Instructions */}
      <div style={{ 
        marginTop: '30px',
        padding: '15px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        fontSize: '14px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>💻 Alternative: Run from Console</h3>
        <p style={{ color: '#666', margin: '0 0 10px 0' }}>
          You can also run this fix directly from the browser console:
        </p>
        <code style={{ 
          display: 'block',
          backgroundColor: '#263238',
          color: '#aed581',
          padding: '10px',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '13px'
        }}>
          {`// Import the function in your component first
import { useFirebase } from './contexts/FirebaseContext'
const { fixQuestionTypesForNullImages } = useFirebase()

// Then call it:
await fixQuestionTypesForNullImages() // Fix all
await fixQuestionTypesForNullImages('mainCategory_26') // Fix specific`}
        </code>
      </div>
    </div>
  )
}

export default FixQuestionTypesPage
