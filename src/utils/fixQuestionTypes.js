// Utility script to fix questionType for questions where questionImageURL is null
// This script will change questionType from "image" to "text" for all questions
// where questionImageURL is null

import { db } from '../config/firebase'
import {
  collection,
  getDocs,
  doc,
  writeBatch
} from 'firebase/firestore'

/**
 * Fix questionType for questions with null questionImageURL
 * @param {string|null} contentId - Optional: specific mainCategory to fix (e.g., "mainCategory_26")
 *                                   If null, will fix all mainCategories
 * @returns {Promise<Object>} Results object with statistics
 */
export const fixQuestionTypesForNullImages = async (contentId = null) => {
  try {
    console.log('🔧 Starting to fix questionType for questions with null questionImageURL...')
    
    const results = {
      totalChecked: 0,
      totalFixed: 0,
      details: []
    }
    
    // Get all home content documents to iterate through
    const homeRef = collection(db, 'home')
    const homeSnapshot = await getDocs(homeRef)
    
    for (const homeDoc of homeSnapshot.docs) {
      // Skip if not a mainCategory document or if contentId is specified and doesn't match
      if (!homeDoc.id.startsWith('mainCategory_')) continue
      if (contentId && homeDoc.id !== contentId) continue
      
      const currentContentId = homeDoc.id
      console.log(`\n📂 Checking ${currentContentId}...`)
      
      try {
        // Get all tests for this content
        const dynamicDocRef = doc(db, 'home', currentContentId)
        const testManageRef = collection(dynamicDocRef, 'testManage')
        const testsSnapshot = await getDocs(testManageRef)
        
        for (const testDoc of testsSnapshot.docs) {
          const testId = testDoc.id
          console.log(`  📋 Checking test: ${testId}`)
          
          // Get all questions for this test
          const testDocRef = doc(testManageRef, testId)
          const questionSetRef = collection(testDocRef, 'questionSet')
          const questionsSnapshot = await getDocs(questionSetRef)
          
          // Use batch for efficient updates
          const batch = writeBatch(db)
          let batchCount = 0
          
          for (const questionDoc of questionsSnapshot.docs) {
            const questionData = questionDoc.data()
            results.totalChecked++
            
            // Check if questionImageURL is null and questionType is "image"
            if (questionData.questionImageURL === null && questionData.questionType === 'image') {
              console.log(`    ✏️  Fixing question: ${questionDoc.id} (changing questionType from "image" to "text")`)
              
              // Update the question to set questionType to "text"
              batch.update(questionDoc.ref, {
                questionType: 'text',
                updatedAt: new Date()
              })
              
              batchCount++
              results.totalFixed++
              
              results.details.push({
                contentId: currentContentId,
                testId: testId,
                questionId: questionDoc.id,
                status: 'fixed'
              })
              
              // Commit batch every 500 operations (Firestore limit)
              if (batchCount >= 500) {
                await batch.commit()
                console.log(`    ✅ Committed batch of ${batchCount} updates`)
                batchCount = 0
              }
            }
          }
          
          // Commit any remaining updates in the batch
          if (batchCount > 0) {
            await batch.commit()
            console.log(`    ✅ Committed final batch of ${batchCount} updates for test ${testId}`)
          }
        }
        
      } catch (error) {
        console.error(`❌ Error processing ${currentContentId}:`, error)
        results.details.push({
          contentId: currentContentId,
          status: 'error',
          error: error.message
        })
      }
    }
    
    console.log('\n✅ Fix completed!')
    console.log(`📊 Total questions checked: ${results.totalChecked}`)
    console.log(`📊 Total questions fixed: ${results.totalFixed}`)
    
    return results
    
  } catch (error) {
    console.error('❌ Error fixing question types:', error)
    throw error
  }
}

// If running this script directly (not as a module)
if (typeof window !== 'undefined') {
  window.fixQuestionTypesForNullImages = fixQuestionTypesForNullImages
  console.log('💡 Function available as: window.fixQuestionTypesForNullImages()')
  console.log('💡 Usage:')
  console.log('   - Fix all: window.fixQuestionTypesForNullImages()')
  console.log('   - Fix specific: window.fixQuestionTypesForNullImages("mainCategory_26")')
}
