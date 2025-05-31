# 🎯 CloutBets - Social Media Prediction Platform

A decentralized prediction market for social media content performance built on Solana blockchain.

## 🚀 Features

- **Multi-Platform Support**: Twitter, YouTube, Reddit, Spotify, Apple Music
- **Real-Time Metrics**: Live data fetching from social platforms
- **Blockchain Integration**: Solana wallet connection and transactions
- **Comment System**: Community discussions on predictions
- **Progress Tracking**: Visual progress bars and percentage indicators
- **Heart System**: Special interactions for music platforms

## 🛠 Tech Stack

**Frontend:**

- React 18 + Vite
- Tailwind CSS
- Solana Web3.js
- React Router

**Backend:**

- Node.js + Express
- MongoDB Atlas
- Real-time API integrations
- Web scraping for metrics

## 🌐 Live Demo

- **Frontend**: https://your-app.vercel.app
- **Backend**: https://your-backend-app.onrender.com

## 🚀 Deployment

### Backend (Render)

1. Fork this repository
2. Create account on [Render.com](https://render.com)
3. Connect GitHub and deploy backend folder
4. Set environment variables in Render dashboard

### Frontend (Vercel)

1. Create account on [Vercel.com](https://vercel.com)
2. Import frontend folder from GitHub
3. Set production environment variables
4. Deploy automatically

## 📱 Local Development

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## 🔧 Environment Variables

### Backend (.env)

```
MONGODB_URI=your_mongodb_atlas_uri
PORT=3001
YOUTUBE_API_KEY=your_youtube_api_key
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret
```

### Frontend (.env.production)

```
VITE_API_URL=https://your-backend-app.onrender.com
```

## 📊 Supported Platforms

- **Twitter**: Real-time likes via syndication API
- **YouTube**: Views, likes, comments via YouTube Data API
- **Reddit**: Upvotes, comments via Reddit API
- **Spotify/Apple Music**: Heart-based engagement system

## 🎮 How to Use

1. **Connect Wallet**: Use Solana wallet (Phantom, Solflare)
2. **Create Pool**: Submit social media URL with prediction target
3. **Place Bets**: Choose "Moonshot" 🚀 or "No Chance" 💩
4. **Track Progress**: Monitor real-time metrics and progress
5. **Claim Rewards**: Collect winnings when pools end

## 🏆 Features

- **Compact Design**: Optimized for mobile and desktop
- **Real-Time Updates**: 30-second refresh intervals
- **Visual Progress**: Animated progress bars
- **Community Engagement**: Comment and discussion system
- **Multi-Platform**: Support for all major social platforms

## 📈 Metrics Display

Each platform shows comprehensive metrics:

- **Twitter**: Live like counts with progress tracking
- **YouTube**: Views, likes, comments in organized boxes
- **Reddit**: Upvotes, comments, subreddit display
- **Music**: Heart counts and community engagement

## 🔐 Security

- Wallet-based authentication
- Secure API endpoints
- Input validation and sanitization
- Rate limiting protection

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Submit pull request

## 📄 License

MIT License - See LICENSE file for details

---

Built with ❤️ for the Solana ecosystem
