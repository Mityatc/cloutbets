# Social Bet Platform

A decentralized betting platform built on Solana that allows users to create and participate in prediction markets for social media content.

## Features

- Create prediction pools for social media content (Twitter, YouTube, Reddit, Spotify, Apple Music)
- Place bets on various metrics (likes, comments, views, upvotes)
- Real-time metric tracking
- Decentralized pool management
- Automatic payouts for winners

## Tech Stack

- Frontend: React.js with Vite
- Backend: Node.js with Express
- Smart Contracts: Rust with Anchor Framework
- Blockchain: Solana
- Database: MongoDB

## Project Structure

```
├── frontend/               # React frontend application
├── backend/               # Node.js backend server
└── smart-contracts/      # Solana smart contracts
    └── social_bet/       # Main program
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- Rust and Cargo
- MongoDB
- Solana CLI tools
- Anchor Framework
- A Solana wallet (e.g., Phantom)

### Environment Variables

#### Frontend (.env)

```env
# API Configuration
VITE_API_URL=http://localhost:3001/api

# YouTube API
VITE_YOUTUBE_API_KEY=your_youtube_api_key

# Reddit API
VITE_REDDIT_CLIENT_ID=your_reddit_client_id
VITE_REDDIT_CLIENT_SECRET=your_reddit_client_secret

# Solana Configuration
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com
VITE_PROGRAM_ID=your_program_id
VITE_LOCAL_RPC_URL=your_solana-test-validator_url
```

#### Backend (.env)

```env
# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/social_bet

# Reddit API Configuration
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret

# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID=your_program_id
VITE_LOCAL_RPC_URL=your_solana-test-validator_url
```

### Installation

1. Clone the repository:

```bash
git clone https://github.com/hash88o/cloutbet
cd social-bet
```

2. Install frontend dependencies:

```bash
cd frontend
npm install
```

3. Install backend dependencies:

```bash
cd ../backend
npm install
```

4. Set up environment variables:
   - Copy `.env.example` to `.env` in both frontend and backend directories
   - Update the values with your own API keys and configuration

### Running the Application

1. Start the backend server:

```bash
cd backend
npm start
```

2. Start the frontend development server:

```bash
cd frontend
npm run dev
```

3. Build and deploy the smart contracts:

```bash
cd smart-contracts/social_bet
anchor build
anchor deploy
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Security

- Never commit `.env` files to version control
- Keep your API keys and secrets secure
- Use environment variables for all sensitive configuration
- Regularly update dependencies to patch security vulnerabilities
- Follow Solana security best practices for wallet management

## Support

For support, please open an issue in the GitHub repository or contact the maintainers.
