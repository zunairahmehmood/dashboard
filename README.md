# 🔐 React Firebase Authentication App

A production-ready authentication system built with **React.js**, **Firebase Authentication**, and **Tailwind CSS**. Features modern UI/UX with login, signup, and protected routes.

## ✨ Features

- ✅ **Email/Password Authentication** with Firebase
- ✅ **Protected Routes** with authentication guards
- ✅ **Modern Premium UI** with Tailwind CSS
- ✅ **Responsive Design** (Mobile & Desktop)
- ✅ **Form Validation** with user-friendly error messages
- ✅ **Loading States** during authentication
- ✅ **Firestore Integration** for storing user data
- ✅ **Auto-redirect** based on auth state
- ✅ **Clean Code** with best practices

## 🚀 Tech Stack

- **React 18** (Functional Components + Hooks)
- **React Router DOM** (v6)
- **Firebase 10** (Authentication + Firestore)
- **Tailwind CSS** (Styling)
- **Vite** (Build Tool)

## 📁 Project Structure

```
auth-app/
├── src/
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Signup.jsx         # Signup page
│   │   └── Dashboard.jsx      # Protected dashboard
│   ├── components/
│   │   └── AuthLayout.jsx     # Reusable auth layout
│   ├── firebase/
│   │   └── firebaseConfig.js  # Firebase configuration
│   ├── App.jsx                # Main app with routing
│   ├── main.jsx               # Entry point
│   └── index.css              # Tailwind CSS imports
├── package.json
├── vite.config.js
├── tailwind.config.js
└── .env.example
```

## 🛠️ Installation & Setup

### 1️⃣ Clone or Download

Download this project to your local machine.

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Firebase Setup

#### A. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name and follow the setup wizard
4. Once created, click on **"Web"** icon (</>) to add a web app
5. Register your app and copy the Firebase configuration

#### B. Enable Authentication

1. In Firebase Console, go to **"Authentication"**
2. Click **"Get Started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"** provider
5. Click **"Save"**

#### C. Enable Firestore (Optional but Recommended)

1. In Firebase Console, go to **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in production mode"** or **"Test mode"**
4. Choose your Firestore location
5. Click **"Enable"**

### 4️⃣ Environment Variables

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Open `.env` and replace the values with your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

**Where to find these values:**
- Firebase Console → Project Settings → General → Your apps → SDK setup and configuration

### 5️⃣ Run the Application

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## 🎨 UI/UX Features

### Design Highlights

- **Gradient Backgrounds** with animated blobs
- **Glassmorphism** effects (backdrop blur)
- **Smooth Animations** on hover and focus
- **Premium Color Palette** (Violet & Pink gradients)
- **Professional Typography** and spacing
- **Responsive Layout** for all screen sizes
- **Loading Indicators** during async operations
- **Error Messages** with shake animation

### Color Palette

| Color      | Hex Code  | Usage           |
|------------|-----------|-----------------|
| Primary    | `#7C3AED` | Violet-600      |
| Secondary  | `#EC4899` | Pink-500        |
| Background | `#F9FAFB` | Gray-50         |
| Dark Text  | `#111827` | Gray-900        |
| Error      | `#EF4444` | Red-500         |

## 📱 Pages

### 1. Login Page (`/login`)
- Email & Password fields
- Remember me checkbox
- Forgot password link
- Social login buttons (UI only)
- Redirect to Signup
- Error handling for:
  - Invalid credentials
  - User not found
  - Too many attempts
  - Account disabled

### 2. Signup Page (`/signup`)
- Full Name field
- Email field
- Password field (min 6 characters)
- Confirm Password field
- Validation for:
  - Empty fields
  - Invalid email format
  - Password length
  - Password mismatch
- Stores user data in Firestore
- Auto-redirect to Dashboard

### 3. Dashboard (`/dashboard`)
- Protected route (requires login)
- User information display
- Logout functionality
- Placeholder for future features

## 🔒 Authentication Flow

```
User visits app
    ↓
Check if authenticated
    ↓
Yes → Redirect to /dashboard
No  → Show /login or /signup
    ↓
After successful login/signup
    ↓
Redirect to /dashboard
```

## 🛡️ Protected Routes

Routes are protected using the `ProtectedRoute` component:

```jsx
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

Features:
- ✅ Auto-redirects unauthenticated users to login
- ✅ Shows loading state while checking auth
- ✅ Persists authentication across page refreshes

## 🔧 Customization

### Change Colors

Edit `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      primary: '#YOUR_COLOR',
      secondary: '#YOUR_COLOR',
    },
  },
}
```

### Add More Fields to Signup

Edit `src/pages/Signup.jsx` and add to `formData` state and Firestore document.

### Add Social Login

Firebase supports Google, GitHub, Facebook, etc. Update `firebaseConfig.js` and add provider-specific logic.

## 📦 Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## 🚀 Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase init hosting
firebase deploy
```

## 🐛 Troubleshooting

### Issue: Firebase errors in console

**Solution:** Make sure you've:
1. Created a Firebase project
2. Enabled Email/Password authentication
3. Added correct credentials to `.env`
4. Restarted the dev server after editing `.env`

### Issue: "User not found" error

**Solution:** 
- Make sure you've signed up first
- Check if Email/Password provider is enabled in Firebase Console

### Issue: Styles not working

**Solution:**
- Make sure Tailwind CSS is properly configured
- Run `npm install` to install all dependencies
- Check if `index.css` is imported in `main.jsx`

## 📄 License

MIT License - feel free to use this in your projects!

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## 📧 Support

If you have questions, please open an issue in the repository.

---

**Built with ❤️ using React, Firebase, and Tailwind CSS**
