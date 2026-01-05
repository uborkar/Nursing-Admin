# Fix Question Types Utility

## Problem
Questions in Firestore have `questionImageURL` set to `null` but `questionType` is set to `"image"`. This causes issues because questions without images should have `questionType` set to `"text"`.

## Solution
This utility automatically fixes all questions where:
- `questionImageURL` is `null`
- `questionType` is `"image"`

It will change `questionType` to `"text"` for these questions.

## Files Created

### 1. `src/contexts/FirebaseContext.jsx` (Updated)
Added the `fixQuestionTypesForNullImages()` function to the Firebase context.

### 2. `src/utils/fixQuestionTypes.js`
Standalone utility script that can be imported and used anywhere.

### 3. `src/components/FixQuestionTypesButton.jsx`
React component with a button to trigger the fix operation.

### 4. `src/pages/FixQuestionTypesPage.jsx`
Full page with UI to run the fix operation.

## Usage Options

### Option 1: Use the UI Page (Recommended)

1. Add the route to your router configuration:

```javascript
import FixQuestionTypesPage from './pages/FixQuestionTypesPage'

// In your router:
<Route path="/fix-question-types" element={<FixQuestionTypesPage />} />
```

2. Navigate to `/fix-question-types` in your browser

3. Choose to fix all categories or a specific one

4. Click the "Fix" button and confirm

### Option 2: Use the Component

Import and use the component anywhere in your app:

```javascript
import FixQuestionTypesButton from './components/FixQuestionTypesButton'

// In your component:
<FixQuestionTypesButton /> // Fix all categories
<FixQuestionTypesButton contentId="mainCategory_26" /> // Fix specific category
```

### Option 3: Use the Firebase Context Function

In any component with access to Firebase context:

```javascript
import { useFirebase } from './contexts/FirebaseContext'

function MyComponent() {
  const { fixQuestionTypesForNullImages } = useFirebase()
  
  const handleFix = async () => {
    // Fix all categories
    const results = await fixQuestionTypesForNullImages()
    
    // Or fix specific category
    const results = await fixQuestionTypesForNullImages('mainCategory_26')
    
    console.log('Results:', results)
  }
  
  return <button onClick={handleFix}>Fix Questions</button>
}
```

### Option 4: Use the Standalone Utility

```javascript
import { fixQuestionTypesForNullImages } from './utils/fixQuestionTypes'

// Fix all categories
const results = await fixQuestionTypesForNullImages()

// Fix specific category
const results = await fixQuestionTypesForNullImages('mainCategory_26')
```

## Results Object

The function returns a results object with:

```javascript
{
  totalChecked: 150,      // Total questions checked
  totalFixed: 25,         // Total questions fixed
  details: [              // Array of detailed results
    {
      contentId: 'mainCategory_26',
      testId: 'test1',
      questionId: 'mainCategory_26_question_1',
      status: 'fixed'
    },
    // ... more details
  ]
}
```

## Firestore Path Structure

The utility works with the following Firestore structure:

```
/home/{mainCategory_ID}/testManage/{testID}/questionSet/{questionID}
```

Example:
```
/home/mainCategory_26/testManage/test1/questionSet/mainCategory_26_question_1
```

## What Gets Updated

For each question where `questionImageURL === null` and `questionType === "image"`:

**Before:**
```javascript
{
  question: "What is...",
  questionType: "image",
  questionImageURL: null,
  // ... other fields
}
```

**After:**
```javascript
{
  question: "What is...",
  questionType: "text",
  questionImageURL: null,
  updatedAt: [current timestamp],
  // ... other fields
}
```

## Performance

- Uses Firestore batch writes for efficiency
- Commits every 500 operations (Firestore limit)
- Clears test cache after updates to ensure fresh data
- Logs progress to console

## Safety Features

- Confirmation dialog before running
- Detailed logging to console
- Error handling for each category
- Returns detailed results for verification
- Only updates questions that match the criteria

## Example Console Output

```
🔧 Starting to fix questionType for questions with null questionImageURL...

📂 Checking mainCategory_26...
  📋 Checking test: test1
    ✏️  Fixing question: mainCategory_26_question_1 (changing questionType from "image" to "text")
    ✏️  Fixing question: mainCategory_26_question_5 (changing questionType from "image" to "text")
    ✅ Committed final batch of 2 updates for test test1

✅ Fix completed!
📊 Total questions checked: 50
📊 Total questions fixed: 2
```

## Troubleshooting

### Issue: Function not found
**Solution:** Make sure you've imported the function correctly from FirebaseContext or the utility file.

### Issue: Permission denied
**Solution:** Ensure your Firebase user has write permissions to the Firestore database.

### Issue: No questions fixed
**Solution:** This means all questions already have the correct `questionType`. Check console logs to verify questions were checked.

## Notes

- The operation is idempotent - running it multiple times won't cause issues
- Only questions with `questionImageURL === null` AND `questionType === "image"` are updated
- All other questions are left unchanged
- The `updatedAt` timestamp is added to track when the fix was applied
