import { doc, updateDoc, getDoc, collection, getDocs, writeBatch, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase.js';

/**
 * Update a single question document in the questionSet subcollection
 * @param {string} testId - The test document ID (e.g., 'test2')
 * @param {string} questionId - The question document ID (e.g., 'question_1')
 * @param {Object} questionData - The question data to update
 */
export const updateSingleQuestion = async (testId, questionId, questionData = {}) => {
  try {
    console.log(`🔄 Updating question: /onlineTests/${testId}/questionSet/${questionId}`);
    
    // Reference to the question document in subcollection
    const questionRef = doc(db, 'onlineTests', testId, 'questionSet', questionId);
    
    // Get current document to see what we're working with
    const questionSnap = await getDoc(questionRef);
    
    if (!questionSnap.exists()) {
      console.error(`❌ Question document does not exist: ${questionId}`);
      return false;
    }
    
    console.log('📄 Current question data:', questionSnap.data());
    
    // Prepare the updated data structure with proper defaults
    const updatedQuestionData = {
      // Fix empty explanation field
      explanation: questionData.explanation || "No explanation provided",
      
      // Fix empty questionName field  
      questionName: questionData.questionName || "Untitled Question",
      
      // Ensure boolean options are properly set
      optionA: questionData.optionA !== undefined ? questionData.optionA : true,
      optionB: questionData.optionB !== undefined ? questionData.optionB : false,
      optionC: questionData.optionC !== undefined ? questionData.optionC : false,
      optionD: questionData.optionD !== undefined ? questionData.optionD : false,
      
      // Add metadata fields
      updatedAt: Timestamp.now(),
      
      // Preserve any existing fields not mentioned
      ...questionSnap.data(),
      
      // Override with our updates
      ...questionData,
      
      // Ensure these are always updated
      explanation: questionData.explanation || questionSnap.data().explanation || "No explanation provided",
      questionName: questionData.questionName || questionSnap.data().questionName || "Untitled Question"
    };
    
    // Update the document
    await updateDoc(questionRef, updatedQuestionData);
    
    console.log('✅ Question updated successfully!');
    console.log('📊 Updated question data:', updatedQuestionData);
    
    return true;
    
  } catch (error) {
    console.error('❌ Error updating question document:', error);
    console.error('🔧 Error details:', error.message);
    return false;
  }
};

/**
 * Update the specific question_1 document with fixed data structure
 * @param {string} testId - The test document ID (default: 'test2')
 */
export const updateQuestion1Data = async (testId = 'test2') => {
  const questionData = {
    explanation: "This is a sample explanation for the question",
    questionName: "Sample Nursing Question 1",
    optionA: true,  // Correct answer
    optionB: false,
    optionC: false,
    optionD: false
  };
  
  return await updateSingleQuestion(testId, 'question_1', questionData);
};

/**
 * Get all questions in a test's questionSet subcollection
 * @param {string} testId - The test document ID
 */
export const getAllQuestions = async (testId) => {
  try {
    console.log(`📋 Getting all questions for test: ${testId}`);
    
    const questionsRef = collection(db, 'onlineTests', testId, 'questionSet');
    const questionsSnap = await getDocs(questionsRef);
    
    const questions = [];
    questionsSnap.forEach((doc) => {
      questions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log(`📊 Found ${questions.length} questions`);
    return questions;
    
  } catch (error) {
    console.error('❌ Error getting questions:', error);
    return [];
  }
};

/**
 * Batch update all questions in a test to fix data structure issues
 * @param {string} testId - The test document ID
 */
export const batchUpdateAllQuestions = async (testId = 'test2') => {
  try {
    console.log(`🔄 Starting batch update for all questions in test: ${testId}`);
    
    // Get all questions first
    const questions = await getAllQuestions(testId);
    
    if (questions.length === 0) {
      console.log('❌ No questions found to update');
      return false;
    }
    
    // Create a batch
    const batch = writeBatch(db);
    
    questions.forEach((question) => {
      const questionRef = doc(db, 'onlineTests', testId, 'questionSet', question.id);
      
      // Fix the data structure for each question
      const updatedData = {
        // Fix empty strings
        explanation: question.explanation || "No explanation provided",
        questionName: question.questionName || `Question ${question.id}`,
        
        // Ensure boolean options
        optionA: question.optionA !== undefined ? Boolean(question.optionA) : false,
        optionB: question.optionB !== undefined ? Boolean(question.optionB) : false,
        optionC: question.optionC !== undefined ? Boolean(question.optionC) : false,
        optionD: question.optionD !== undefined ? Boolean(question.optionD) : false,
        
        // Add timestamp
        updatedAt: Timestamp.now(),
        
        // Preserve other existing fields
        ...question
      };
      
      // Remove the id field as it's not part of the document data
      delete updatedData.id;
      
      batch.update(questionRef, updatedData);
    });
    
    // Commit the batch
    await batch.commit();
    
    console.log(`✅ Successfully updated ${questions.length} questions`);
    return true;
    
  } catch (error) {
    console.error('❌ Error in batch update:', error);
    return false;
  }
};

/**
 * Get a specific question document
 * @param {string} testId - The test document ID
 * @param {string} questionId - The question document ID
 */
export const getQuestion = async (testId, questionId) => {
  try {
    const questionRef = doc(db, 'onlineTests', testId, 'questionSet', questionId);
    const questionSnap = await getDoc(questionRef);
    
    if (questionSnap.exists()) {
      return {
        id: questionSnap.id,
        ...questionSnap.data()
      };
    } else {
      console.log(`❌ No question found: ${questionId}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting question:', error);
    return null;
  }
};

// Export default function for easy import
export default updateQuestion1Data;
