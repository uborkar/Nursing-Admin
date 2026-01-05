# Subnote Data Structure Documentation

## Firestore Path
```
/alerts/{alertId}/subnotes/{subnoteId}
```

**Example Path:**
```
/alerts/-OdIJhxbO3ba8NeDKa3b/subnotes/Ae1TbCyyabSYKbZn2kW0
```

## Data Structure Types

### 1. Text Subnote (Basic)
For simple text-based subnotes:
```javascript
{
  title: "Optional Title",             // Optional title (string)
  message: "Your text content here",   // Required content (string)
  createdAt: Timestamp,                // Auto-generated Firestore timestamp
  updatedAt: Timestamp,                // Auto-generated Firestore timestamp
  createdBy: "admin@nursingexam.com"   // User who created the subnote
}
```

### 2. File-based Subnote (Word Documents, PDFs, etc.)
For uploaded file content with metadata:
```javascript
{
  title: "document.docx",              // File name as title
  message: "<p>HTML content...</p>",   // Converted HTML content from file
  fileUrl: "https://firebasestorage.googleapis.com/...", // Storage download URL
  fileName: "document.docx",           // Original file name
  fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // MIME type
  isFileContent: true,                 // Flag indicating content from file
  isWordFile: false,                   // Display preference (false = show inline)
  createdAt: Timestamp,                // Auto-generated
  updatedAt: Timestamp,                // Auto-generated
  createdBy: "admin@nursingexam.com"   // User who created the subnote
}
```

## Data Validation & Storage Process

### Automatic Data Validation
The system now includes comprehensive data validation through the `validateSubnoteData()` function:

- ✅ **Content Validation**: Ensures either title or message has content
- ✅ **Type Safety**: Properly handles string trimming and boolean casting
- ✅ **Metadata Preservation**: Preserves all file-related metadata
- ✅ **Timestamp Management**: Automatically adds createdAt and updatedAt
- ✅ **Error Handling**: Comprehensive error messages and logging

### Enhanced Logging
All subnote operations now include detailed logging:
- 📝 Creation process tracking
- 📖 Retrieval confirmation with counts
- 🔄 Update operation logging
- 🗑️ Deletion confirmation
- 🧪 Data integrity testing

## Usage Examples

### Adding a Text Subnote
```javascript
await addAlertSubnote(alertId, {
  title: "Important Note",
  message: "This is a simple text subnote with proper validation."
})
```

### Adding a File Subnote
```javascript
await addAlertSubnote(alertId, {
  title: "important-document.docx",
  message: "<p>Converted HTML content from Word document...</p>",
  fileUrl: "https://firebasestorage.googleapis.com/...",
  fileName: "important-document.docx",
  fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  isFileContent: true,
  isWordFile: false
})
```

### Data Integrity Testing
```javascript
// Test all aspects of subnote data storage
const success = await testSubnoteDataIntegrity(alertId)
console.log(success ? 'All tests passed!' : 'Some tests failed')
```

## API Functions

### Create (Add)
```javascript
addAlertSubnote(alertId, subnoteData)
```
- **Validation**: Comprehensive data structure validation
- **Logging**: Detailed creation process tracking
- **Returns**: New subnote ID
- **Path**: `/alerts/{alertId}/subnotes/{newId}`

### Read (Get)
```javascript
getAlertSubnotes(alertId)
```
- **Ordering**: Newest first (by createdAt)
- **Timestamps**: Properly converted from Firestore format
- **Returns**: Array of subnote objects with IDs
- **Logging**: Fetch confirmation with counts

### Update
```javascript
updateAlertSubnote(alertId, subnoteId, updateData)
```
- **Preservation**: Maintains existing data structure
- **Timestamps**: Auto-adds updatedAt and updatedBy
- **Logging**: Detailed update operation tracking

### Delete
```javascript
deleteAlertSubnote(alertId, subnoteId)
```
- **Confirmation**: Detailed deletion logging
- **Cleanup**: Removes document from Firestore
- **Note**: Does not auto-delete associated files from Storage

### Test Data Integrity
```javascript
testSubnoteDataIntegrity(alertId)
```
- **Comprehensive**: Tests both text and file subnotes
- **Validation**: Verifies data structure integrity
- **Cleanup**: Automatically removes test data
- **Returns**: Boolean success indicator

## Data Storage Guarantees

### What is Preserved
✅ All file metadata (fileUrl, fileName, fileType)  
✅ Content flags (isFileContent, isWordFile)  
✅ User information (createdBy, updatedBy)  
✅ Timestamps (createdAt, updatedAt)  
✅ Core content (title, message)  
✅ Additional metadata fields  

### What is Validated
✅ Required content presence  
✅ Data type consistency  
✅ Database connectivity  
✅ Alert ID existence  
✅ Proper error handling  

### What is Logged
📝 Creation process with path confirmation  
📖 Retrieval operations with counts  
🔄 Update operations with field tracking  
🗑️ Deletion confirmations  
❌ Comprehensive error details  
🧪 Test results and validation  

## Testing Component

A `SubnoteDataTester` component is available for development/debugging:

```jsx
import SubnoteDataTester from '../components/SubnoteDataTester'

// Use in any component
<SubnoteDataTester alertId="-OdIJhxbO3ba8NeDKa3b" />
```

**Features:**
- Run comprehensive data integrity tests
- Add test text and file subnotes
- View current subnotes with metadata
- Real-time validation feedback

## Security & Best Practices

### Database Security
- Firestore security rules should restrict access
- User authentication required for operations
- Input validation on all data fields

### File Handling
- Validate file types before upload
- Check file sizes to prevent abuse
- Store files in organized Storage paths
- Consider file cleanup strategies

### Data Integrity
- Always use the provided validation functions
- Handle errors gracefully in UI
- Provide user feedback for operations
- Log operations for debugging

### Performance
- Subnotes are ordered by creation date
- Consider pagination for large datasets
- Use proper Firestore indexing
- Monitor query performance

## Common Issues & Solutions

### Issue: Data not saving properly
**Solution**: Check validation logs, ensure all required fields are provided

### Issue: File metadata missing
**Solution**: Verify all file fields (fileUrl, fileName, fileType) are included

### Issue: Timestamps not working
**Solution**: Ensure Firestore is properly initialized and timestamps are converted

### Issue: Permission denied
**Solution**: Check Firestore security rules and user authentication

---

**Path Confirmation**: All subnotes are stored at `/alerts/{alertId}/subnotes/{subnoteId}` with complete data integrity and comprehensive validation.