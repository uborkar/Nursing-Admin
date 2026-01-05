#!/usr/bin/env node

/**
 * Direct script to update question data in Firestore subcollections
 * Run with: node scripts/updateQuestions.js
 */

import { 
  updateQuestion1Data, 
  getAllQuestions, 
  batchUpdateAllQuestions,
  getQuestion 
} from '../src/utils/updateQuestionData.js';

async function main() {
  console.log('🚀 Starting Question update script...\n');
  
  const testId = process.argv[2] || 'test2';
  const operation = process.argv[3] || 'update-question-1';
  
  console.log(`📋 Test ID: ${testId}`);
  console.log(`🔧 Operation: ${operation}\n`);
  
  try {
    switch (operation) {
      case 'list':
        console.log('📋 Listing all questions...');
        const questions = await getAllQuestions(testId);
        if (questions.length > 0) {
          console.log(`\n✅ Found ${questions.length} questions:`);
          questions.forEach((q) => {
            console.log(`\n📄 ${q.id}:`);
            console.log(`  Question Name: ${q.questionName || 'Empty'}`);
            console.log(`  Explanation: ${q.explanation || 'Empty'}`);
            console.log(`  Options: A=${q.optionA}, B=${q.optionB}, C=${q.optionC}, D=${q.optionD}`);
          });
        } else {
          console.log('❌ No questions found');
        }
        break;
        
      case 'update-question-1':
        console.log('🔄 Updating question_1...');
        const success1 = await updateQuestion1Data(testId);
        if (success1) {
          console.log('\n✅ Question 1 updated successfully!');
          
          // Show the updated question
          const updatedQ1 = await getQuestion(testId, 'question_1');
          if (updatedQ1) {
            console.log('\n📄 Updated question_1 data:');
            console.log(JSON.stringify(updatedQ1, null, 2));
          }
        } else {
          console.log('\n❌ Failed to update question_1');
          process.exit(1);
        }
        break;
        
      case 'batch-update':
        console.log('🔄 Batch updating all questions...');
        const successBatch = await batchUpdateAllQuestions(testId);
        if (successBatch) {
          console.log('\n✅ All questions updated successfully!');
          
          // Show updated questions
          const updatedQuestions = await getAllQuestions(testId);
          console.log(`\n📊 Updated ${updatedQuestions.length} questions`);
        } else {
          console.log('\n❌ Failed to batch update questions');
          process.exit(1);
        }
        break;
        
      case 'view':
        const questionId = process.argv[4] || 'question_1';
        console.log(`👁️ Viewing question: ${questionId}`);
        const question = await getQuestion(testId, questionId);
        if (question) {
          console.log('\n📄 Question data:');
          console.log(JSON.stringify(question, null, 2));
        } else {
          console.log(`\n❌ Question ${questionId} not found`);
        }
        break;
        
      default:
        console.log('❌ Unknown operation. Available operations:');
        console.log('  - list: List all questions');
        console.log('  - update-question-1: Update question_1 with sample data');
        console.log('  - batch-update: Update all questions to fix data structure');
        console.log('  - view [questionId]: View a specific question');
        console.log('\nUsage: node scripts/updateQuestions.js [testId] [operation] [questionId]');
        console.log('Example: node scripts/updateQuestions.js test2 update-question-1');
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
