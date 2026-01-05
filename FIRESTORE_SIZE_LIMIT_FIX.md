# Firestore Document Size Limit Fix

## Problem
Users were encountering the error: "Failed to upload file: Failed to create subnote. The value of property 'message' is longer than 1048487 bytes."

This occurs because Firestore has a maximum document size limit of 1 MB (1,048,576 bytes), and large Word documents with images often exceed this limit when converted to HTML.

## Solution Implemented

### 1. Document Size Validation
- Added `getDocumentSizeInBytes()` function to check document size before saving
- Set safety limits (FIRESTORE_MAX_DOCUMENT_SIZE = 1,048,487 bytes)

### 2. Automatic Image Compression
- Implemented `compressImagesInContent()` function
- Automatically compresses base64 images in HTML content
- Reduces image dimensions to max 800px and quality to 70%
- Maintains visual quality while significantly reducing file size

### 3. Content Chunking System
- When content is still too large after compression, automatically splits it into smaller chunks
- Each chunk stays well under the 1MB limit (900KB safety margin)
- Stores chunks as subcollection: `alerts/{alertId}/subnotes/{subnoteId}/chunks`
- Parent document contains metadata about chunking

### 4. Seamless Reconstruction
- Modified `getAlertSubnotes()` to automatically reconstruct chunked content
- Users see the complete document as if it was never split
- Added visual indicators for processed content (🗜️ Optimized, 📦 Large Content)

### 5. Smart Update Handling
- `updateAlertSubnote()` can convert between regular and chunked subnotes as needed
- Handles size changes during edits
- Maintains data integrity during conversions

### 6. Enhanced User Experience
- Added file size warnings for large uploads (>10MB)
- Progress indicators during processing
- Clear status badges showing optimization type
- Informational alerts explaining what happened to the content

## Technical Implementation

### Key Functions Added:
- `getDocumentSizeInBytes(data)` - Calculate document size
- `splitContentIntoChunks(content)` - Split large content
- `compressImagesInContent(htmlContent)` - Compress embedded images
- `createChunkedSubnote(alertId, data, chunks)` - Create chunked documents
- `getSubnoteChunks(alertId, subnoteId)` - Retrieve and reconstruct chunks
- `updateSubnoteChunks(alertId, subnoteId, newContent)` - Update chunked content

### Modified Functions:
- `addAlertSubnote()` - Now handles size checking and automatic processing
- `getAlertSubnotes()` - Automatically reconstructs chunked content
- `updateAlertSubnote()` - Smart conversion between regular/chunked
- `deleteAlertSubnote()` - Properly cleans up chunks

### UI Improvements:
- Status badges for processed content
- File size warnings
- Processing information in view modal
- Enhanced error messages

## Benefits

1. **No More Size Limit Errors**: Large documents are automatically handled
2. **Transparent to Users**: Content appears as normal despite background processing
3. **Optimized Storage**: Images are compressed, saving space
4. **Scalable**: Can handle documents of any size
5. **Backwards Compatible**: Existing subnotes continue to work
6. **Self-Healing**: Can convert between formats as needed

## Usage

Users can now upload any size Word document without worry. The system will:
1. First attempt image compression if content is too large
2. If still too large, automatically chunk the content
3. Display helpful indicators showing what was done
4. Provide seamless viewing and editing experience

The fix is completely automatic and requires no changes to user workflow.