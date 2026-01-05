# TestCounts Field Fix

## Problem
The `testCounts` field in `/home/mainCategory_*` documents was not being updated when tests were added or deleted in the `/home/mainCategory_*/testManage/` subcollection.

## Root Cause
The `addTestQuestions` and `deleteTestQuestions` functions in `FirebaseContext.jsx` were not updating the parent document's `testCounts` field after creating or deleting tests.

## Solution Implemented

### 1. Updated `addTestQuestions` Function
- **Location**: `src/contexts/FirebaseContext.jsx` (lines 565-569)
- **Change**: After creating a new test, the function now increments the `testCounts` field in the parent document
- **Code Added**:
```javascript
// Increment testCounts in parent document
await updateDoc(dynamicDocRef, {
  testCounts: (snapshot.docs.length || 0) + 1
})
console.log('✅ Updated testCounts to:', snapshot.docs.length + 1)
```

### 2. Updated `deleteTestQuestions` Function
- **Location**: `src/contexts/FirebaseContext.jsx` (lines 902-911)
- **Change**: After deleting a test, the function now decrements the `testCounts` field in the parent document
- **Code Added**:
```javascript
// Decrement testCounts in parent document
const parentDocSnap = await getDoc(dynamicDocRef)
if (parentDocSnap.exists()) {
  const currentCount = parentDocSnap.data().testCounts || 0
  const newCount = Math.max(0, currentCount - 1)
  await updateDoc(dynamicDocRef, {
    testCounts: newCount
  })
  console.log('✅ Updated testCounts from', currentCount, 'to', newCount)
}
```

### 3. Added `syncTestCounts` Helper Function
- **Location**: `src/contexts/FirebaseContext.jsx` (lines 290-310)
- **Purpose**: Manually sync the `testCounts` field with the actual number of tests in the subcollection
- **Usage**: Can be called to fix existing data where the count is incorrect
- **Code**:
```javascript
const syncTestCounts = async (contentId) => {
  try {
    console.log('🔄 Syncing testCounts for contentId:', contentId)
    
    const dynamicDocRef = doc(db, 'home', contentId)
    const testManageRef = collection(dynamicDocRef, 'testManage')
    const snapshot = await getDocs(testManageRef)
    
    const actualTestCount = snapshot.docs.length
    
    await updateDoc(dynamicDocRef, {
      testCounts: actualTestCount
    })
    
    console.log('✅ Synced testCounts to:', actualTestCount)
    return actualTestCount
  } catch (error) {
    console.error('Error syncing testCounts:', error)
    throw error
  }
}
```

### 4. Added UI Button for Manual Sync
- **Location**: `src/pages/HomeContentView.jsx`
- **Change**: Added a "Sync Count" button in the Tests section
- **Features**:
  - Icon: RefreshCw (rotating arrows)
  - Tooltip: "Sync test count with Firestore"
  - Position: Next to "Manage Tests" button
  - Action: Calls `syncTestCounts` and reloads the content

## How to Fix Existing Data

### For mainCategory_23 (or any other category):

1. **Via UI** (Recommended):
   - Navigate to the Home Content View page for the category
   - Click the "Sync Count" button in the Tests section
   - The system will count actual tests and update the `testCounts` field

2. **Via Console** (Alternative):
   - Open browser console
   - Call the sync function manually:
   ```javascript
   // Assuming you have access to Firebase context
   await syncTestCounts('mainCategory_23')
   ```

## Testing

To verify the fix works:

1. **Test Adding a Test**:
   - Go to Tests Management for any category
   - Create a new test
   - Check Firestore: `/home/mainCategory_XX/testCounts` should increment

2. **Test Deleting a Test**:
   - Delete an existing test
   - Check Firestore: `/home/mainCategory_XX/testCounts` should decrement

3. **Test Manual Sync**:
   - Click "Sync Count" button on Home Content View page
   - Verify the count matches actual number of tests in `/testManage/` subcollection

## Files Modified

1. `src/contexts/FirebaseContext.jsx`
   - Added `syncTestCounts` function
   - Updated `addTestQuestions` to increment count
   - Updated `deleteTestQuestions` to decrement count
   - Exported `syncTestCounts` in value object

2. `src/pages/HomeContentView.jsx`
   - Imported `RefreshCw` icon and `syncTestCounts` function
   - Added `handleSyncTestCounts` handler
   - Added "Sync Count" button in UI

## Notes

- The fix ensures that going forward, all test additions and deletions will automatically update the `testCounts` field
- For existing data with incorrect counts, use the "Sync Count" button to fix them
- The sync function is safe to call multiple times - it simply recounts and updates
