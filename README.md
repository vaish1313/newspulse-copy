# NewsPulse - Full Stack News Application

A modern full-stack news application built with React Native (Expo) for the frontend and Node.js/Express for the backend.

## 📱 Features

- **User Authentication**: Register and login with JWT-based authentication
- **News Feed**: Browse latest news articles from various sources
- **Article Details**: Read full articles with images and metadata
- **Bookmarks**: Save articles for later reading (backend ready)
- **Comments**: Add comments to articles (backend ready)
- **Tags**: Tag articles for organization (backend ready)
- **Category Filtering**: Filter news by categories
- **Auto-refresh**: Pull-to-refresh functionality
- **Responsive Design**: Beautiful UI with modern design principles

## 🏗️ Architecture

### Frontend
- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: TanStack Query (React Query)
- **Navigation**: Expo Router
- **Storage**: AsyncStorage
- **HTTP Client**: Axios
- **UI**: Custom components with Lucide icons

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **News Source**: News API integration
- **Scheduled Jobs**: node-cron for automatic news fetching

## 📁 Project Structure

```
news-pulse-main/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth middleware
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API routes
│   │   ├── jobs/            # Scheduled jobs
│   │   └── server.js        # Entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/                 # Expo Router pages
│   │   ├── (auth)/         # Auth screens
│   │   └── (app)/          # Main app screens
│   ├── contexts/           # React contexts
│   ├── services/           # API service layer
│   │   ├── api.ts          # Axios configuration
│   │   ├── authService.ts  # Auth API calls
│   │   ├── newsService.ts  # News API calls
│   │   ├── bookmarkService.ts
│   │   ├── commentService.ts
│   │   └── tagService.ts
│   ├── constants/          # App constants
│   ├── package.json
│   └── tsconfig.json
│
├── INTEGRATION_GUIDE.md    # Detailed integration docs
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- Expo CLI (optional, will be installed with dependencies)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Install CORS package** (if not already installed):
   ```bash
   npm install cors
   ```

4. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

5. **Configure `.env` file**:
   ```env
   MONGODB_URI=mongodb://localhost:27017/newspulse
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   NEWS_API_KEY=your_news_api_key_here
   ```

   Get a free News API key from: https://newsapi.org/

6. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

7. **Start the backend server**:
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure API base URL**:
   
   Open `services/api.ts` and update the `API_BASE_URL`:
   
   - **For web/iOS simulator**: `http://localhost:5000/api`
   - **For Android emulator**: `http://10.0.2.2:5000/api`
   - **For physical device**: `http://YOUR_COMPUTER_IP:5000/api`

4. **Start the Expo development server**:
   ```bash
   npm start
   ```

5. **Run on your preferred platform**:
   - Press `w` for web
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app for physical device

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Articles
- `GET /api/articles` - Get all articles
- `GET /api/articles?category=Technology` - Filter by category
- `GET /api/articles/:id` - Get single article

### Bookmarks (Protected)
- `POST /api/bookmarks/:articleId` - Bookmark article
- `GET /api/bookmarks` - Get user bookmarks
- `DELETE /api/bookmarks/:articleId` - Remove bookmark

### Comments
- `GET /api/comments/:articleId` - Get article comments
- `POST /api/comments/:articleId` - Add comment

### Tags
- `GET /api/tags/:articleId` - Get article tags
- `POST /api/tags/:articleId` - Add tag

## 🔐 Authentication Flow

1. User registers/logs in via frontend
2. Backend validates credentials and returns JWT token
3. Token stored in AsyncStorage
4. Token automatically included in subsequent API requests
5. Protected routes verify token via middleware

## 🛠️ Technologies Used

### Frontend
- React Native 0.81.5
- Expo ~54.0
- TypeScript ~5.9
- TanStack Query ^5.90
- Axios ^1.12
- Expo Router ~6.0
- Lucide React Native ^0.548
- AsyncStorage ^2.2

### Backend
- Express ^4.19
- Mongoose ^8.4
- JWT ^9.0
- bcryptjs ^2.4
- Axios ^1.7
- node-cron ^3.0
- CORS ^2.8
- dotenv ^16.4

## 📝 Environment Variables

### Backend (.env)
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
NEWS_API_KEY=your_news_api_key
```

### Frontend
No environment file needed. Update `services/api.ts` directly.

## 🧪 Testing the Application

1. **Start both servers** (backend and frontend)
2. **Register a new account**
3. **Login with credentials**
4. **Browse news articles**
5. **Click on an article** to view details
6. **Pull down to refresh** the news feed
7. **Logout** from the header button

## 🔧 Troubleshooting

### Backend Issues

**MongoDB Connection Error**:
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify network connectivity

**CORS Error**:
- Verify `cors` package is installed
- Check `app.use(cors())` is in server.js

**JWT Error**:
- Ensure JWT_SECRET is set in .env
- Check token format in requests

### Frontend Issues

**Network Error**:
- Verify backend is running on correct port
- Check API_BASE_URL in services/api.ts
- For physical devices, use computer's IP address

**TypeScript Errors**:
- Run `npm install` to ensure all dependencies are installed
- Check tsconfig.json configuration

**Login/Register Not Working**:
- Check backend logs for errors
- Verify API endpoints are correct
- Check network connectivity

## 📚 Additional Documentation

See `INTEGRATION_GUIDE.md` for detailed information about:
- Service layer architecture
- Data flow diagrams
- API integration details
- Advanced configuration options

## 🎨 UI/UX Features

- Modern gradient backgrounds
- Smooth animations
- Pull-to-refresh functionality
- Loading states
- Error handling with user-friendly messages
- Responsive design
- Card-based article layout
- Icon integration with Lucide

## 🚧 Future Enhancements

- [ ] Add bookmark UI in article details
- [ ] Implement comments section UI
- [ ] Add tag management UI
- [ ] Category filter chips
- [ ] Search functionality
- [ ] User profile page
- [ ] Push notifications
- [ ] Dark mode support
- [ ] Offline support
- [ ] Share articles

## 📄 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🐛 Known Issues

- Article detail page needs single article API endpoint (now implemented)
- Bookmark, comment, and tag features need UI implementation (backend ready)

## 📞 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using React Native and Node.js**
