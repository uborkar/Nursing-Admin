# Manual Sync Test Counts

## Option 1: Use the UI Button (Recommended)

1. Go to the Home page (Offline Tests tab)
2. Click the **"Sync Counts"** button at the top right
3. Confirm the sync operation
4. Check Firestore - all testCounts should be updated

## Option 2: Run in Browser Console

If the button doesn't work, open the browser console (F12) and run:

```javascript
// Get Firebase context
const { syncAllTestCounts } = window.__FIREBASE_CONTEXT__ || {};

if (syncAllTestCounts) {
  syncAllTestCounts()
    .then(results => {
      console.log('Sync completed:', results);
      alert('Sync completed! Check console for details.');
    })
    .catch(error => {
      console.error('Sync failed:', error);
      alert('Sync failed: ' + error.message);
    });
} else {
  console.error('Firebase context not available');
}
```

## Option 3: Sync Single Document

To sync a specific document (e.g., mainCategory_26):

```javascript
// In browser console
const { syncTestCounts } = window.__FIREBASE_CONTEXT__ || {};

if (syncTestCounts) {
  syncTestCounts('mainCategory_26')
    .then(count => {
      console.log('Synced testCounts to:', count);
      alert('Synced! testCounts = ' + count);
    })
    .catch(error => {
      console.error('Sync failed:', error);
    });
}
```

## Verify the Fix

After syncing, check Firestore:
- mainCategory_26 should show `testCounts: 2` (since it has test1 and test2)
- All other documents should show correct counts

## If Sync Button Doesn't Appear

Make sure you're on the **Offline Tests** tab, not the Online Tests tab.
