# NewsPulse Mobile - Setup Guide

A beautiful React Native news app with authentication and backend integration.

## 🌟 Features

- **✨ Modern UI/UX**: Clean, card-based layout inspired by Apple News and Medium
- **🔐 Authentication**: JWT-based login/signup with AsyncStorage persistence
- **📰 News Feed**: Beautiful news articles with images, sources, and descriptions
- **🔄 Pull-to-Refresh**: Swipe down to refresh news articles
- **📱 Smooth Animations**: Splash screen with animated logo reveal
- **🎨 Gradient Design**: Beautiful purple gradient theme throughout
- **📖 Article Details**: Full article view with author, date, and content
- **💾 Offline Support**: JWT token persisted in AsyncStorage
- **🚀 Cross-Platform**: Works on iOS, Android, and Web

## 🎯 Project Structure

```
├── app/                          # Expo Router screens
│   ├── (auth)/                  # Authentication flow
│   │   ├── _layout.tsx         # Auth layout
│   │   ├── login.tsx           # Login screen
│   │   └── register.tsx        # Signup screen
│   ├── (app)/                   # Main app flow (protected)
│   │   ├── _layout.tsx         # App layout with header
│   │   ├── home.tsx            # News listing screen
│   │   └── news/[id].tsx       # News detail screen
│   ├── index.tsx                # Animated splash screen
│   ├── _layout.tsx              # Root layout with providers
│   └── +not-found.tsx           # 404 screen
├── services/                     # API layer
│   ├── api.ts                   # Axios instance with interceptors
│   ├── authService.ts           # Authentication API calls
│   └── newsService.ts           # News API calls
├── contexts/                     # Global state management
│   └── AuthContext.tsx          # Auth state with JWT persistence
└── constants/                    # App constants
    └── colors.ts                # Color palette
```

## 🔌 Backend Integration

This app connects to a Node.js + Express backend at `http://localhost:5000/api`.

### Expected Backend Endpoints:

```
POST /api/auth/login
  Body: { email: string, password: string }
  Response: { token: string, user: { id, email, name } }

POST /api/auth/register
  Body: { email: string, password: string, name: string }
  Response: { token: string, user: { id, email, name } }

GET /api/news
  Headers: Authorization: Bearer <token>
  Response: NewsArticle[]

GET /api/news/:id
  Headers: Authorization: Bearer <token>
  Response: NewsArticle
```

### NewsArticle Type:

```typescript
{
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  source: string;
  author?: string;
  publishedAt: string; // ISO date
  url?: string;
}
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Bun package manager
- Your backend running on `http://localhost:5000/api`

### Installation

```bash
# Install dependencies
bun install

# Start development server
bun run start

# Start web preview
bun run start-web
```

### Testing on Your Device

1. **iOS**: Download [Expo Go](https://apps.apple.com/app/expo-go/id982107779) from App Store
2. **Android**: Download [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent) from Google Play
3. Scan the QR code from your terminal

### Configuration

To change the backend URL, update the API_BASE_URL in `services/api.ts`:

```typescript
const API_BASE_URL = "http://localhost:5000/api"; // Change this
```

**Note for mobile testing**: When testing on a physical device, replace `localhost` with your computer's local IP address (e.g., `http://192.168.1.100:5000/api`).

## 📱 Screens

### 1. Splash Screen (`app/index.tsx`)

- Animated logo reveal with scale and fade effects
- Purple gradient background
- Auto-navigates to login after 2.5 seconds

### 2. Authentication Flow (`app/(auth)/`)

- **Login Screen**: Email/password login with loading states
- **Register Screen**: Name, email, password signup
- Beautiful gradient design with icon inputs
- Error handling with alerts
- Link between login/signup screens

### 3. News Feed (`app/(app)/home.tsx`)

- Card-based news layout with images
- Pull-to-refresh functionality
- Personalized welcome message
- Logout button in header
- Loading and error states
- Empty state handling

### 4. Article Detail (`app/(app)/news/[id].tsx`)

- Full-screen article view
- Header image
- Source, author, and date metadata
- Formatted content display
- Back navigation

## 🔐 Authentication Flow

1. **Initial Load**: App checks AsyncStorage for stored JWT token
2. **Authenticated**: If token exists → redirect to home
3. **Not Authenticated**: If no token → redirect to login
4. **Login/Register**: Success → store token & user → redirect to home
5. **Logout**: Clear token & user → redirect to login

## 🎨 Design Principles

- **Modern & Minimal**: Clean card layouts, ample whitespace
- **Mobile-First**: Optimized for touch interactions
- **Consistent Colors**: Purple gradient theme (#667eea → #764ba2)
- **Smooth Transitions**: Native animations and micro-interactions
- **Readability**: Large, clear typography with proper hierarchy
- **Visual Feedback**: Loading states, error messages, success states

## 🛠️ Tech Stack

- **React Native 0.79** - Cross-platform mobile framework
- **Expo SDK 53** - Development platform and tooling
- **Expo Router 5** - File-based navigation
- **TypeScript 5.8** - Type safety
- **React Query** - Server state management
- **Axios** - HTTP client with interceptors
- **AsyncStorage** - Local storage for JWT tokens
- **Lucide React Native** - Beautiful icons
- **Expo Linear Gradient** - Gradient backgrounds

## 📝 Code Organization

### Services Layer (`services/`)

Handles all API communication with proper typing and error handling:

- **api.ts**: Axios instance with JWT interceptor
- **authService.ts**: Login and register endpoints
- **newsService.ts**: News fetching endpoints

### Context Layer (`contexts/`)

Global state management with React Query integration:

- **AuthContext.tsx**: Authentication state, JWT persistence, auto-redirects

### Screen Layer (`app/`)

File-based routing with Expo Router:

- Grouped routes: `(auth)` and `(app)` for separate flows
- Protected routes: Auth context handles redirects
- Stack navigation with custom headers

## 🔧 Customization

### Change Theme Colors

Edit the gradient colors throughout the app:

```typescript
// Update in all screens
<LinearGradient colors={["#667eea", "#764ba2"]} />
```

### Change API Base URL

Update in `services/api.ts`:

```typescript
const API_BASE_URL = "https://your-backend.com/api";
```

### Add New Screens

1. Create file in appropriate folder: `app/(app)/new-screen.tsx`
2. Add routing in parent `_layout.tsx` if needed
3. Use existing patterns for consistency

## 🐛 Troubleshooting

### Backend Connection Issues

**Problem**: "Network Error" or "Cannot connect to backend"

**Solution**:

- Ensure backend is running on `http://localhost:5000`
- On physical devices, use your local IP instead of localhost
- Check CORS settings in your backend

### Authentication Not Persisting

**Problem**: User logged out on app restart

**Solution**:

- Check AsyncStorage permissions
- Verify token is being stored in `AuthContext.tsx`
- Clear app data and try again

### Build Errors

**Problem**: TypeScript or build errors

**Solution**:

```bash
# Clear cache and reinstall
rm -rf node_modules
bun install
bunx expo start --clear
```

## 📄 API Error Handling

The app includes comprehensive error handling:

- **401 Unauthorized**: Automatically clears token and redirects to login
- **Network Errors**: Shows retry button with error message
- **Loading States**: Activity indicators during requests
- **Empty States**: Helpful messages when no data available

## 🚢 Deployment

### Publish to App Stores

```bash
# Install EAS CLI
bun i -g @expo/eas-cli

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

### Web Deployment

```bash
# Build for web
bunx expo export --platform web

# Deploy to Vercel, Netlify, or any static host
```

---

Built with ❤️ using [Rork](https://rork.com) - AI-powered mobile app development
