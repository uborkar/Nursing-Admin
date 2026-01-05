#!/usr/bin/env node

/**
 * Direct script to update Firestore data
 * Run with: node scripts/updateFirestore.js
 */

import { updateOnlineTestData, getCurrentTestData } from '../src/utils/updateFirestoreData.js';

async function main() {
  console.log('🚀 Starting Firestore update script...\n');
  
  try {
    // Show current data first
    console.log('📋 Current data:');
    const currentData = await getCurrentTestData();
    if (currentData) {
      console.log(JSON.stringify(currentData, null, 2));
    }
    
    console.log('\n🔄 Updating data structure...');
    
    // Perform the update
    const success = await updateOnlineTestData();
    
    if (success) {
      console.log('\n✅ Update completed successfully!');
      
      // Show updated data
      console.log('\n📋 Updated data:');
      const updatedData = await getCurrentTestData();
      if (updatedData) {
        console.log(JSON.stringify(updatedData, null, 2));
      }
    } else {
      console.log('\n❌ Update failed. Check the logs above for details.');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n💥 Script failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run the script
main();
