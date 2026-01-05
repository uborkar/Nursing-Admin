import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase.js';

/**
 * Update Firestore document at /onlineTests/test2
 * Fixes data structure issues and ensures proper data types
 */
export const updateOnlineTestData = async () => {
  try {
    console.log('🔄 Starting Firestore data update...');
    
    // Reference to the document
    const docRef = doc(db, 'onlineTests', 'test2');
    
    // First, get the current document to see what we're working with
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.error('❌ Document does not exist at /onlineTests/test2');
      return false;
    }
    
    console.log('📄 Current document data:', docSnap.data());
    
    // Prepare the updated data structure
    const updatedData = {
      // Keep existing timestamps or create new ones
      createdAt: Timestamp.fromDate(new Date('2025-10-16T18:23:33+05:30')),
      updatedAt: Timestamp.now(), // Update to current time
      
      // Fix duration - ensure it's a number
      duration: 60,
      
      // Fix date timestamps
      startDate: Timestamp.fromDate(new Date('2025-10-18T12:30:00+05:30')),
      endDate: Timestamp.fromDate(new Date('2025-10-20T13:30:00+05:30')),
      
      // Fix question-related fields
      questionCount: 0,
      totalQuestions: 0,
      questionIds: [], // Ensure it's an empty array
      
      // Fix totalMarks - should be number, not string
      totalMarks: 0, // Changed from empty string to number
      
      // Keep test name
      testName: "on_test13"
    };
    
    // Update the document
    await updateDoc(docRef, updatedData);
    
    console.log('✅ Document updated successfully!');
    console.log('📊 Updated data structure:', updatedData);
    
    // Verify the update by reading the document again
    const verifySnap = await getDoc(docRef);
    console.log('🔍 Verified updated document:', verifySnap.data());
    
    return true;
    
  } catch (error) {
    console.error('❌ Error updating Firestore document:', error);
    console.error('🔧 Error details:', error.message);
    return false;
  }
};

/**
 * Alternative update function with custom data
 * @param {Object} customData - Custom data to update
 */
export const updateOnlineTestWithCustomData = async (customData) => {
  try {
    console.log('🔄 Starting custom Firestore data update...');
    
    const docRef = doc(db, 'onlineTests', 'test2');
    
    // Ensure updatedAt is always set to current time
    const dataToUpdate = {
      ...customData,
      updatedAt: Timestamp.now()
    };
    
    await updateDoc(docRef, dataToUpdate);
    
    console.log('✅ Custom data updated successfully!');
    console.log('📊 Updated with:', dataToUpdate);
    
    return true;
    
  } catch (error) {
    console.error('❌ Error updating with custom data:', error);
    return false;
  }
};

/**
 * Get current document data
 */
export const getCurrentTestData = async () => {
  try {
    const docRef = doc(db, 'onlineTests', 'test2');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log('❌ No document found at /onlineTests/test2');
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting document:', error);
    return null;
  }
};

// Export default function for easy import
export default updateOnlineTestData;
