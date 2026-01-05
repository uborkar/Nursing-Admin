# 🏥 Nursing Exam Admin Panel - React Version

A modern, responsive admin panel built with **React + Vite** for managing nursing examination apps. This is a pure frontend application that connects directly to Firebase for data management.

## ✨ Features

### 🔐 **Authentication**
- Secure admin login system
- Session management with localStorage
- Password change functionality
- Protected routes

### 📊 **Dashboard**
- Real-time analytics and statistics
- Quick action buttons
- Recent activity overview
- Performance metrics

### ❓ **Question Management**
- Add, edit, and delete exam questions
- Multiple choice format (A, B, C, D)
- Live question preview
- Category assignment
- Difficulty levels (Easy, Medium, Hard)
- Answer explanations
- Search and filtering

### 📁 **Category Management**
- Create and organize subject categories
- Pre-built nursing category templates
- Category usage statistics
- Question count tracking

### 👥 **User Management**
- View registered app users
- User performance tracking
- Export user data to CSV
- Individual user profiles with exam history

### 📈 **Analytics & Reporting**
- Score distribution charts
- Category performance analysis
- Time-based filtering
- Pass rate statistics
- User engagement metrics

### ⚙️ **Settings**
- Profile management
- Password change
- Account security

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Firebase project with Realtime Database

### Installation

1. **Clone and Install**
   ```bash
   cd E:\ITPL\Nursing-Exam
   npm install
   ```

2. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Realtime Database
   - Get your Firebase config from Project Settings
   - Update `.env` file with your Firebase credentials:

   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com/
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access Admin Panel**
   - Open http://localhost:3001
   - Login with default credentials:
     - **Email:** admin@nursingexam.com
     - **Password:** admin123

## 🏗️ Tech Stack

- **Frontend:** React 18 + Vite
- **Styling:** Tailwind CSS
- **Database:** Firebase Realtime Database
- **Icons:** Lucide React
- **Notifications:** React Hot Toast
- **Routing:** React Router DOM

## 📱 Mobile App Integration

Your React Native or Flutter nursing app can integrate with this admin panel through Firebase:

### Reading Questions
```javascript
// Get questions by category
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';

const getQuestionsByCategory = async (categoryId) => {
  const questionsRef = ref(database, 'questions');
  const categoryQuery = query(questionsRef, orderByChild('category'), equalTo(categoryId));
  const snapshot = await get(categoryQuery);
  return snapshot.val();
};
```

### Submitting Results
```javascript
// Save exam result
import { ref, push, set } from 'firebase/database';

const submitExamResult = async (userId, score, totalQuestions, categoryId) => {
  const resultsRef = ref(database, 'results');
  const newResultRef = push(resultsRef);
  await set(newResultRef, {
    userId,
    score,
    totalQuestions,
    category: categoryId,
    completedAt: Date.now()
  });
};
```

## 🗄️ Database Structure

```json
{
  "questions": {
    "questionId": {
      "question": "What is the normal heart rate for adults?",
      "options": ["60-100 bpm", "80-120 bpm", "50-90 bpm", "70-110 bpm"],
      "correctAnswer": 0,
      "category": "categoryId",
      "difficulty": "medium",
      "explanation": "Normal adult heart rate is 60-100 beats per minute",
      "createdAt": 1699123456789,
      "createdBy": "admin@nursingexam.com"
    }
  },
  "categories": {
    "categoryId": {
      "name": "Fundamentals of Nursing",
      "description": "Basic nursing principles and patient care",
      "createdAt": 1699123456789,
      "createdBy": "admin@nursingexam.com"
    }
  },
  "users": {
    "userId": {
      "email": "user@example.com",
      "name": "John Doe",
      "registrationDate": 1699123456789
    }
  },
  "results": {
    "resultId": {
      "userId": "userId",
      "score": 17,
      "totalQuestions": 20,
      "category": "categoryId",
      "completedAt": 1699123456789
    }
  }
}
```

## 🔒 Security Setup

### Firebase Security Rules
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "questions": {
      ".indexOn": ["category", "difficulty", "createdAt"]
    },
    "results": {
      ".indexOn": ["userId", "category", "completedAt"]
    },
    "users": {
      ".indexOn": ["email", "registrationDate"]
    }
  }
}
```

### Production Checklist
- [ ] Change default admin credentials
- [ ] Set up Firebase Authentication (optional)
- [ ] Configure proper Firebase security rules
- [ ] Set up HTTPS for production
- [ ] Enable Firebase Analytics
- [ ] Set up error monitoring

## 🎨 UI Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Modern Interface** - Clean, professional admin panel design
- **Interactive Elements** - Live previews, hover effects, smooth animations
- **Accessibility** - Proper form labels, keyboard navigation
- **Dark Mode Ready** - Easy to implement with Tailwind CSS

## 📦 Build for Production

```bash
# Build the application
npm run build

# Preview the build
npm run preview
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service like:
- Netlify
- Vercel
- Firebase Hosting
- GitHub Pages

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure
```
src/
├── components/          # Reusable UI components
├── contexts/           # React Context providers
├── pages/              # Page components
├── config/             # Configuration files
├── App.jsx             # Main app component
├── main.jsx            # App entry point
└── index.css           # Global styles
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

For support or questions:
- Email: imrankhanonnet@gmail.com
- Create an issue on GitHub

---

**Built with ❤️ for nursing education**
