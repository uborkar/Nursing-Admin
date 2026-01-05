# Leaderboard Weekly and Monthly Marks Fix

## Issue Summary
The leaderboard was showing 0 for weekly and monthly marks even though users had completed online tests within those time periods.

## Root Cause Analysis

### Problem 1: Missing Fields in Data Retrieval ✅ FIXED
The `getLeaderboard()` function in `FirebaseContext.jsx` was fetching leaderboard data from Firestore but was **not retrieving** the `weeklyMarks` and `monthlyMarks` fields, even though these fields were being calculated and saved.

**Location:** `src/contexts/FirebaseContext.jsx` - `getLeaderboard()` function (line ~2941)

**What was happening:**
1. User completes online test → Saved to `/users/{email}/onlineTests` ✅
2. Leaderboard page loads → Calculates weekly/monthly marks from test results ✅
3. Leaderboard saves calculated marks to `/leaderboard/{email}` ✅
4. **BUT** when fetching leaderboard data, `weeklyMarks` and `monthlyMarks` were not included ❌
5. Result: Fields defaulted to 0 in the UI

### Problem 2: Missing Fields in New User Creation ✅ FIXED
When creating a new user, the initial leaderboard entry didn't include `weeklyMarks` and `monthlyMarks` fields.

**Location:** `src/contexts/FirebaseContext.jsx` - User creation function (line ~1297)

## Changes Made

### Change 1: Updated `getLeaderboard()` Function
**File:** `src/contexts/FirebaseContext.jsx`

Added the following fields to the data retrieval:
```javascript
weeklyMarks: data.weeklyMarks || 0,
monthlyMarks: data.monthlyMarks || 0,
```

This ensures that when leaderboard data is fetched from Firestore, the weekly and monthly marks are properly included.

### Change 2: Updated New User Leaderboard Entry
**File:** `src/contexts/FirebaseContext.jsx`

Added initialization of weekly and monthly marks when creating leaderboard entries for new users:
```javascript
weeklyMarks: 0,
monthlyMarks: 0
```

## How the System Works (After Fix)

### Data Flow:
1. **User completes online test**
   - Test result saved to `/users/{email}/onlineTests/{testId}`
   - Contains: `score`, `submitedDate`, `testName`, etc.

2. **Leaderboard page loads**
   - Fetches all leaderboard entries from `/leaderboard` collection
   - For each user, fetches their test results from `/users/{email}/onlineTests`
   - **Calculates weekly marks**: Sum of scores from tests in last 7 days
   - **Calculates monthly marks**: Sum of scores from tests in last 30 days
   - **Saves to Firestore**: Updates `/leaderboard/{email}` with calculated marks

3. **Display**
   - All-time tab: Shows `onlineTestMarks` (total)
   - Weekly tab: Shows `weeklyMarks` (last 7 days)
   - Monthly tab: Shows `monthlyMarks` (last 30 days)

### Time Calculation Logic:
```javascript
// Weekly: Tests from last 7 days
const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

// Monthly: Tests from last 30 days
const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
```

## Testing the Fix

### Before Fix:
- ❌ Weekly marks showed 0 even with recent tests
- ❌ Monthly marks showed 0 even with recent tests
- ✅ All-time marks showed correctly

### After Fix:
- ✅ Weekly marks show sum of scores from last 7 days
- ✅ Monthly marks show sum of scores from last 30 days
- ✅ All-time marks continue to show correctly

### How to Verify:
1. Open the Leaderboard page in admin dashboard
2. Check the "Weekly" tab - should show marks for users with tests in last 7 days
3. Check the "Monthly" tab - should show marks for users with tests in last 30 days
4. If data still shows 0, click "Rebuild Leaderboard" button to recalculate

## Important Notes

1. **Automatic Updates**: The leaderboard recalculates weekly/monthly marks every time the page loads
2. **Rebuild Button**: Manually triggers a full recalculation if needed
3. **Data Source**: Weekly/monthly marks are calculated from actual test results, not stored values
4. **Persistence**: Calculated marks are saved to Firestore for faster subsequent loads

## Files Modified

1. `src/contexts/FirebaseContext.jsx`
   - Updated `getLeaderboard()` to fetch `weeklyMarks` and `monthlyMarks`
   - Updated user creation to initialize `weeklyMarks` and `monthlyMarks`

## No Further Changes Needed

The leaderboard calculation logic in `Leaderboard.jsx` was already correct:
- ✅ Properly calculates weekly marks from test dates
- ✅ Properly calculates monthly marks from test dates
- ✅ Properly saves calculated marks to Firestore
- ✅ The only issue was the retrieval, which is now fixed
