import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import heroImage from '../../Assets/WhatsApp Image 2025-05-30 at 6.50.08 PM.jpeg';
import gameVideo from '../../Assets/1f9fabee2449310893f1e639bb9c4535.mp4';
import socialMediaImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.18 PM (1).jpeg';
import fourthImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.14 PM.jpeg';
import fourthVideo from '../../Assets/Untitled video - Made with Clipchamp.mp4';
import platform1 from '../../Assets/WhatsApp_Image_2025-05-30_at_5.59.12_PM-removebg-preview.png';
import platform2 from '../../Assets/WhatsApp_Image_2025-05-30_at_5.59.06_PM-removebg-preview.png';
import platform3 from '../../Assets/WhatsApp_Image_2025-05-30_at_5.59.04_PM-removebg-preview.png';
import platform4 from '../../Assets/images-removebg-preview (1).png';
import platform5 from '../../Assets/3d-render-spotify-logo-translucent-green-gently-spinning-upward-neon-green-lines-pulse-from_1020495-783852-removebg-preview.png';
import leftViralImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.19 PM (1).jpeg';
import rightViralImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.17 PM.jpeg';
import leftTrendImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.16 PM (1).jpeg';
import rightTrendImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.15 PM.jpeg';
import millionaireImage from '../../Assets/WhatsApp_Image_2025-05-30_at_5.59.18_PM-removebg-preview.png';
import leftPillImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.16 PM.jpeg';
import rightPillImage from '../../Assets/WhatsApp Image 2025-05-30 at 5.59.17 PM (1).jpeg';
import finalImage from '../../Assets/WhatsApp Image 2025-05-30 at 6.50.00 PM.jpeg';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons';

const Home = () => {
  const [typewriterText, setTypewriterText] = useState('');
  const fullText = 'READY TO BE THE NEXT MILLIONAIRE ?';
  const navigate = useNavigate();
  const { connected } = useWallet();
  
  useState(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypewriterText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);
    
    return () => clearInterval(timer);
  }, []);

  // Add smooth scrolling and gaming effects
  useState(() => {
    // Add smooth scrolling to the entire page
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Add custom scrollbar styling
    const style = document.createElement('style');
    style.textContent = `
      /* Gaming-style scrollbar */
      ::-webkit-scrollbar {
        width: 12px;
      }
      
      ::-webkit-scrollbar-track {
        background: #000;
        border-left: 2px solid #00ffff;
      }
      
      ::-webkit-scrollbar-thumb {
        background: linear-gradient(180deg, #00ffff, #00ff88);
        border-radius: 6px;
        border: 1px solid #000;
      }
      
      ::-webkit-scrollbar-thumb:hover {
        background: linear-gradient(180deg, #00ff88, #00ffff);
      }
      
      /* Smooth transitions for all sections */
      .section-transition {
        transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      }
      
      /* Gaming-style focus effects */
      * {
        scroll-margin-top: 2rem;
      }
      
      /* Smooth fade-in animations */
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .fade-in-section {
        animation: fadeInUp 0.8s ease-out;
      }
      
      /* Parallax scrolling effect */
      .parallax-slow {
        transform: translateY(0);
        transition: transform 0.1s ease-out;
      }
    `;
    document.head.appendChild(style);
    
    // Add scroll-based animations
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.5;
      
      // Parallax effect for background elements
      const parallaxElements = document.querySelectorAll('.parallax-slow');
      parallaxElements.forEach(element => {
        element.style.transform = `translateY(${rate}px)`;
      });
    };
    
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.head.removeChild(style);
    };
  }, []);

  // Handle CTA button clicks
  const handleCtaClick = () => {
    navigate('/pools');
  };

  return (
    <div className="min-h-screen section-transition">
      {/* Hero Section - Responsive */}
      <div className="relative min-h-screen w-full flex flex-col lg:flex-row section-transition fade-in-section">
        {/* Background gradient for smooth transition */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-20 parallax-slow"></div>
        
        {/* Left Side - Text Content - Now responsive */}
        <div className="w-full lg:w-1/2 bg-black flex flex-col justify-center items-start p-4 sm:p-6 md:p-8 lg:p-12 relative min-h-screen lg:min-h-0">
          {/* Background gradient for smooth transition */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black to-transparent lg:to-transparent"></div>
          
          {/* Content */}
          <div className="relative z-10 text-white w-full max-w-lg mx-auto lg:mx-0">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 lg:mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent text-center lg:text-left">
              CLOUTBETS
            </h1>
            <p className="text-base sm:text-lg lg:text-xl mb-6 lg:mb-8 text-gray-300 leading-relaxed text-center lg:text-left">
            Dive into the ultimate crypto-powered betting experience. Place your bets, win big, and dominate the leaderboard in this high-stakes world of CloutBet.
            </p>
            
            {/* Game-style buttons - Now responsive and functional */}
            <div className="flex flex-col space-y-3 sm:space-y-4 mb-6 lg:mb-8 w-full">
              <button 
                onClick={handleCtaClick}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto"
              >
                BET NOW
              </button>
              <button 
                onClick={handleCtaClick}
                className="border-2 border-white hover:bg-white hover:text-black text-white px-6 sm:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 w-full sm:w-auto"
              >
                JOIN THE GAME
              </button>
            </div>
            
            {/* Game stats or features - Now responsive */}
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-8 text-sm justify-center lg:justify-start">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-blue-400">10M+</div>
                <div className="text-gray-400">Users</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-green-400">4.8★</div>
                <div className="text-gray-400">Rating</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-purple-400">TRUST</div>
                <div className="text-gray-400">Worthy</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Side - Complete Image - Now responsive */}
        <div className="w-full lg:w-1/2 relative overflow-hidden order-first lg:order-last min-h-[40vh] lg:min-h-screen">
          <img
            src={heroImage}
            alt="Game Hero"
            className="w-full h-full object-cover object-center"
          />
          
          {/* Optional: Subtle overlay for blending */}
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black to-transparent opacity-30 hidden lg:block"></div>
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent opacity-50 lg:hidden"></div>
        </div>
      </div>
      
      {/* Second Section - Video on Left - Now responsive */}
      <div className="relative min-h-screen w-full flex flex-col lg:flex-row bg-black section-transition fade-in-section">
        {/* Background transition effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-black to-gray-900 opacity-30 parallax-slow"></div>
        
        {/* Left Side - Video - Now responsive */}
        <div className="w-full lg:w-1/2 relative overflow-hidden min-h-[40vh] lg:min-h-screen">
          <video
            src={gameVideo}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          
          {/* Optional: Subtle overlay for smooth transition to text */}
          <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black to-transparent opacity-30 hidden lg:block"></div>
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent opacity-50 lg:hidden"></div>
        </div>
        
        {/* Right Side - Text Content - Now responsive */}
        <div className="w-full lg:w-1/2 bg-black flex flex-col justify-center items-center lg:items-start p-4 sm:p-6 md:p-8 lg:p-12 relative">
          {/* Background gradient for smooth blending */}
          <div className="absolute inset-0 bg-gradient-to-l from-black via-black to-transparent lg:via-black lg:to-transparent"></div>
          
          {/* Content */}
          <div className="relative z-10 text-white max-w-lg text-center lg:text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 lg:mb-6 bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent">
              EPIC GAMING
            </h2>
            <p className="text-base sm:text-lg lg:text-xl mb-6 lg:mb-8 text-gray-300 leading-relaxed">
              Experience the thrill of next-generation crypto betting. Advanced algorithms, real-time predictions, and massive rewards await.
            </p>
            
            {/* Features grid - Now responsive */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 lg:mb-8">
              <div className="bg-white/5 rounded-lg p-3 sm:p-4 border border-cyan-400/30">
                <div className="text-cyan-400 text-xl sm:text-2xl mb-2">⚡</div>
                <div className="text-white font-semibold text-sm sm:text-base">Instant Payouts</div>
                <div className="text-gray-400 text-xs sm:text-sm">Lightning-fast rewards</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3 sm:p-4 border border-green-400/30">
                <div className="text-green-400 text-xl sm:text-2xl mb-2">🚀</div>
                <div className="text-white font-semibold text-sm sm:text-base">High Returns</div>
                <div className="text-gray-400 text-xs sm:text-sm">Massive multipliers</div>
              </div>
            </div>
            
            <button 
              onClick={handleCtaClick}
              className="bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-400 hover:to-green-400 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto"
            >
              START PLAYING
            </button>
          </div>
        </div>
      </div>
      
      {/* Third Section - Social Media Message */}
      <div className="relative min-h-screen w-full flex flex-col lg:flex-row bg-black section-transition fade-in-section">
        {/* Gaming transition background */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-black to-orange-900 opacity-20 parallax-slow"></div>
        
        {/* Left Side - Social Media Message - Responsive */}
        <div className="w-full lg:w-1/2 bg-black flex flex-col justify-center items-start p-4 sm:p-6 md:p-8 lg:p-12 relative order-2 lg:order-1">
          <div className="relative z-10 text-white max-w-lg mx-auto lg:mx-0">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent text-center lg:text-left">
              VIRAL CHAOS
            </h2>
            <p className="text-base sm:text-lg lg:text-xl mb-6 lg:mb-8 text-gray-300 leading-relaxed text-center lg:text-left">
            The world runs on trends. While everyone else chases clout, you bet on it and turn trends into wins. Predict the next viral moment, stake your bets, and ride the wave of social media madness.
            </p>
            
            {/* Action buttons - Responsive */}
            <div className="flex flex-col space-y-3 sm:space-y-4 mb-6 lg:mb-8">
              <button 
                onClick={handleCtaClick}
                className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto"
              >
                BET ON THE HYPE
              </button>
              <button 
                onClick={handleCtaClick}
                className="border-2 border-red-500 hover:bg-red-500 hover:text-white text-red-500 px-6 sm:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 w-full sm:w-auto"
              >
                JOIN THE GAME
              </button>
            </div>
            
            {/* Stats - Responsive */}
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-8 text-sm">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-red-400">VIRAL</div>
                <div className="text-gray-400">Content</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-orange-400">BIG</div>
                <div className="text-gray-400">Profits</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-yellow-400">FAST</div>
                <div className="text-gray-400">Money</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Side - Social Media Image - Responsive */}
        <div className="w-full lg:w-1/2 relative overflow-hidden min-h-[40vh] lg:min-h-screen order-1 lg:order-2">
          <img
            src={socialMediaImage}
            alt="Social Media Impact"
            className="w-full h-full object-cover object-center"
          />
          
          {/* Dark overlay for dramatic effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-40"></div>
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black to-transparent opacity-50 hidden lg:block"></div>
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent opacity-50 lg:hidden"></div>
        </div>
      </div>
      
      {/* Fourth Section - Image Left, Video Right */}
      <div className="relative h-screen w-full flex bg-black section-transition fade-in-section">
        {/* Cyberpunk transition background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-900 via-black to-purple-900 opacity-25 parallax-slow"></div>
        
        {/* Left Side - Image */}
        <div className="w-1/2 relative overflow-hidden">
          <img
            src={fourthImage}
            alt="Fourth Section"
            className="w-full h-full object-cover object-center opacity-50"
          />
          
          {/* Comprehensive fading border effects for image */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-25"></div>
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black opacity-15"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black opacity-20"></div>
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black to-transparent opacity-40"></div>
        </div>
        
        {/* Right Side - Video */}
        <div className="w-1/2 relative overflow-hidden flex items-center justify-center">
          <div className="relative w-4/5 aspect-square rounded-full overflow-hidden shadow-2xl">
            <video
              src={fourthVideo}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover scale-150"
            />
            
            {/* Circular fading border effects for video */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-20 rounded-full"></div>
            <div className="absolute inset-0 bg-gradient-to-l from-black via-transparent to-transparent opacity-20 rounded-full"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-15 rounded-full"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-transparent opacity-15 rounded-full"></div>
          </div>
        </div>
        
        {/* Overlay Text - Welcome to Cloutbets */}
        <div className="absolute inset-0 flex items-center justify-center z-20 px-4">
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-bold text-white text-center leading-tight drop-shadow-2xl">
            <span className="block sm:inline">Welcome to</span>
            <span className="block sm:inline sm:ml-4">
              <span className="bg-gradient-to-r from-yellow-400 to-blue-400 bg-clip-text text-transparent">
                Cloutbets
              </span>
            </span>
          </h1>
        </div>
      </div>
      
      {/* Platforms Section */}
      <div className="relative min-h-screen w-full bg-black flex flex-col items-center justify-center section-transition fade-in-section py-8 px-4">
        {/* Gaming grid background */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900 via-black to-green-900 opacity-15 parallax-slow"></div>
        
        {/* GTA-style Platforms Heading */}
        <div className="mb-8 sm:mb-12 lg:mb-16">
          <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-9xl font-black text-white text-center uppercase tracking-wider transform -skew-x-6 relative">
            <span className="absolute inset-0 text-yellow-400 transform translate-x-1 translate-y-1 sm:translate-x-2 sm:translate-y-2 blur-sm">PLATFORMS</span>
            <span className="relative z-10 bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">PLATFORMS</span>
            {/* GTA-style border effects - responsive */}
            <div className="absolute -inset-2 sm:-inset-4 border-2 sm:border-4 border-yellow-400 transform skew-x-6 opacity-30"></div>
            <div className="absolute -inset-1 sm:-inset-2 border-1 sm:border-2 border-white transform skew-x-3 opacity-20"></div>
          </h2>
        </div>
        
        {/* Platform Logos - Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-12 w-full max-w-6xl px-4">
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex items-center justify-center transition-all transform hover:scale-110 p-2 sm:p-4 mx-auto">
            <img src={platform1} alt="Platform 1" className="w-full h-full object-contain filter drop-shadow-lg" />
          </div>
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex items-center justify-center transition-all transform hover:scale-110 p-1 sm:p-2 mx-auto">
            <img src={platform2} alt="Platform 2" className="w-full h-full object-contain filter drop-shadow-lg scale-110 sm:scale-125" />
          </div>
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex items-center justify-center transition-all transform hover:scale-110 p-2 sm:p-4 mx-auto">
            <img src={platform3} alt="Platform 3" className="w-full h-full object-contain filter drop-shadow-lg" />
          </div>
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex items-center justify-center transition-all transform hover:scale-110 p-1 sm:p-2 mx-auto">
            <img src={platform4} alt="Platform 4" className="w-full h-full object-contain filter drop-shadow-lg scale-110 sm:scale-125" />
          </div>
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex items-center justify-center transition-all transform hover:scale-110 p-1 mx-auto col-span-2 sm:col-span-1">
            <img src={platform5} alt="Platform 5" className="w-full h-full object-contain filter drop-shadow-lg scale-125 sm:scale-150" />
          </div>
        </div>
      </div>
      
      {/* Viral Betting Section */}
      <div className="relative h-screen w-full flex bg-black section-transition fade-in-section">
        {/* Matrix-style transition background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-900 via-black to-yellow-900 opacity-20 parallax-slow"></div>
        
        {/* Left Side - Image */}
        <div className="w-1/2 relative overflow-hidden">
          <img
            src={leftViralImage}
            alt="Viral Content Left"
            className="w-full h-full object-cover object-center opacity-60"
          />
          
          {/* Fading border effects for left image */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-30"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-25"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black opacity-25"></div>
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black to-transparent opacity-40"></div>
        </div>
        
        {/* Right Side - Image */}
        <div className="w-1/2 relative overflow-hidden">
          <img
            src={rightViralImage}
            alt="Viral Content Right"
            className="w-full h-full object-cover object-center opacity-60"
          />
          
          {/* Fading border effects for right image */}
          <div className="absolute inset-0 bg-gradient-to-l from-black via-transparent to-transparent opacity-30"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-25"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black opacity-25"></div>
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent opacity-40"></div>
        </div>
        
        {/* GTA-style Overlay Text */}
        <div className="absolute inset-0 flex items-center justify-center z-20 px-4">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-black text-white uppercase tracking-wider transform -skew-x-3 relative mb-2 sm:mb-4">
              <span className="absolute inset-0 text-green-400 transform translate-x-1 translate-y-1 sm:translate-x-3 sm:translate-y-3 blur-sm">BET ON VIRAL</span>
              <span className="relative z-10 bg-gradient-to-r from-white via-yellow-300 to-white bg-clip-text text-transparent">BET ON VIRAL</span>
              {/* GTA-style border effects - responsive */}
              <div className="absolute -inset-3 sm:-inset-6 border-2 sm:border-4 border-green-400 transform skew-x-3 opacity-25"></div>
              <div className="absolute -inset-1 sm:-inset-3 border-1 sm:border-2 border-yellow-400 transform skew-x-2 opacity-20"></div>
            </h1>
            <p className="text-sm sm:text-lg md:text-xl lg:text-2xl text-gray-300 font-semibold uppercase tracking-wide px-4">
              Profit from predicting the next viral sensation
            </p>
          </div>
        </div>
      </div>
      
      {/* Trend Betting Section */}
      <div className="relative min-h-screen w-full bg-black overflow-hidden section-transition fade-in-section">
        {/* Neon transition background */}
        <div className="absolute inset-0 bg-gradient-to-bl from-blue-900 via-black to-cyan-900 opacity-25 parallax-slow"></div>
        
        {/* Background Image - Single Large Image */}
        <div className="absolute inset-0">
          <img
            src={rightTrendImage}
            alt="Trend Betting Background"
            className="w-full h-full object-cover opacity-40"
          />
          
          {/* Dramatic overlay effects */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black to-transparent opacity-80"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black opacity-60"></div>
        </div>
        
        {/* Floating Left Image - Responsive positioning */}
        <div className="absolute top-4 left-4 sm:top-8 sm:left-8 md:top-16 md:left-16 w-32 h-32 sm:w-48 sm:h-48 md:w-80 md:h-80 transform rotate-6 hover:rotate-12 transition-transform duration-500">
          <img
            src={leftTrendImage}
            alt="Trend Analysis"
            className="w-full h-full object-cover rounded-2xl shadow-2xl opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-transparent to-purple-600 opacity-30 rounded-2xl"></div>
        </div>
        
        {/* Content Block - Responsive positioning */}
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 md:bottom-20 md:right-16 md:left-auto md:max-w-2xl">
          <div className="bg-black bg-opacity-80 p-4 sm:p-6 md:p-8 rounded-lg border-l-4 border-blue-500 backdrop-blur-sm">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-4 leading-tight">
              MASTER THE 
              <span className="block text-2xl sm:text-3xl md:text-4xl lg:text-6xl bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                TREND GAME
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 mb-4 sm:mb-6 leading-relaxed">
              Join the elite circle of trend predictors. Place strategic bets, analyze patterns, and turn viral moments into profit streams.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button 
                onClick={handleCtaClick}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-bold transition-all transform hover:scale-105 text-sm sm:text-base"
              >
                START TRADING
              </button>
              <button 
                onClick={handleCtaClick}
                className="border-2 border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-bold transition-all text-sm sm:text-base"
              >
                LEARN MORE
              </button>
            </div>
          </div>
        </div>
        
        {/* Top Stats - Responsive */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 sm:top-8 md:top-20">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 md:gap-8 text-center">
            <div className="bg-black bg-opacity-60 p-2 sm:p-3 md:p-4 rounded-lg backdrop-blur-sm">
              <div className="text-lg sm:text-2xl md:text-3xl font-bold text-cyan-400">$2.4M</div>
              <div className="text-xs sm:text-sm text-gray-400">TOTAL WINNINGS</div>
            </div>
            <div className="bg-black bg-opacity-60 p-2 sm:p-3 md:p-4 rounded-lg backdrop-blur-sm">
              <div className="text-lg sm:text-2xl md:text-3xl font-bold text-blue-400">89%</div>
              <div className="text-xs sm:text-sm text-gray-400">SUCCESS RATE</div>
            </div>
            <div className="bg-black bg-opacity-60 p-2 sm:p-3 md:p-4 rounded-lg backdrop-blur-sm">
              <div className="text-lg sm:text-2xl md:text-3xl font-bold text-purple-400">50K+</div>
              <div className="text-xs sm:text-sm text-gray-400">ACTIVE TRADERS</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Millionaire Challenge Section */}
      <div className="relative min-h-screen w-full bg-gradient-to-b from-gray-900 via-black to-purple-900 flex flex-col items-center justify-center overflow-hidden py-16 section-transition fade-in-section">
        {/* Electric transition background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-900 via-black to-cyan-900 opacity-30 parallax-slow"></div>
        
        {/* Animated background effects */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-20 w-32 h-32 bg-cyan-500 rounded-full filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-32 w-24 h-24 bg-purple-500 rounded-full filter blur-xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-32 left-40 w-28 h-28 bg-pink-500 rounded-full filter blur-xl animate-pulse delay-2000"></div>
          <div className="absolute bottom-20 right-20 w-36 h-36 bg-blue-500 rounded-full filter blur-xl animate-pulse delay-500"></div>
        </div>
        
        {/* Gaming-style container */}
        <div className="relative bg-gradient-to-br from-gray-800 via-gray-900 to-black p-6 rounded-2xl border-2 border-cyan-400 shadow-2xl backdrop-blur-sm max-w-2xl">
          {/* Neon glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 opacity-20 rounded-2xl filter blur-sm"></div>
          
          {/* Image container */}
          <div className="relative w-80 h-80 flex items-center justify-center mb-4 mx-auto">
            <img
              src={millionaireImage}
              alt="Next Millionaire"
              className="max-w-full max-h-full object-contain drop-shadow-2xl filter brightness-110 contrast-110"
            />
          </div>
          
          {/* Gaming-style typewriter text */}
          <div className="relative text-center">
            <h1 className="text-3xl font-black uppercase tracking-wider mb-3 relative">
              <span className="absolute inset-0 text-cyan-400 blur-sm">
                {typewriterText}
              </span>
              <span className="relative text-white font-black bg-gradient-to-r from-cyan-300 via-white to-purple-300 bg-clip-text text-transparent">
                {typewriterText}
              </span>
              <span className="animate-pulse text-cyan-400 ml-1">█</span>
            </h1>
            
            {/* Gaming UI elements */}
            <div className="flex items-center justify-center space-x-4 mb-3">
              <div className="h-1 w-8 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"></div>
              <span className="text-cyan-300 font-mono text-xs uppercase tracking-widest">
                ⚡ ELITE STATUS ⚡
              </span>
              <div className="h-1 w-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
            </div>
            
            {/* Level indicator */}
            <div className="bg-gray-800 border border-cyan-400 rounded-lg p-2 mb-4">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-mono mb-1">
                <span>WEALTH LEVEL</span>
                <span>∞</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-400 to-purple-500 h-2 rounded-full w-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom action area */}
        <div className="mt-6 text-center">
          <button 
            onClick={handleCtaClick}
            className="relative bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white px-10 py-3 rounded-full font-black text-lg uppercase tracking-wide transition-all transform hover:scale-110 shadow-lg overflow-hidden"
          >
            <span className="relative z-10">ASCEND TO WEALTH</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent opacity-20 transform -skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
          </button>
        </div>
        
        {/* Gaming-style corner elements */}
        <div className="absolute top-8 left-8 text-cyan-400 font-mono text-sm">
          <div>STATUS: LOADING...</div>
          <div>WEALTH.EXE RUNNING</div>
        </div>
        <div className="absolute top-8 right-8 text-purple-400 font-mono text-sm text-right">
          <div>PLAYER.ID: 00001</div>
          <div>CREDITS: ∞</div>
        </div>
      </div>
      
      {/* Pill Choice Section */}
      <div className="relative h-screen w-full bg-black flex items-center justify-center overflow-hidden section-transition fade-in-section">
        {/* Matrix choice background */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-black to-green-900 opacity-25 parallax-slow"></div>
        
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-red-900 opacity-80"></div>
        
        {/* Left Card - Broke */}
        <div className="relative group">
          <div className="w-80 h-96 bg-gradient-to-br from-red-800 to-red-900 rounded-lg shadow-2xl border-2 border-red-500 overflow-hidden transform hover:scale-105 transition-all duration-300">
            <img
              src={leftPillImage}
              alt="Broke Choice"
              className="w-full h-full object-cover opacity-80"
            />
            
            {/* Card overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
            
            {/* Card label */}
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-red-400 font-black text-xl uppercase tracking-wider">BROKE LIFE</h3>
              <p className="text-gray-300 text-sm">Stay in the grind</p>
            </div>
          </div>
        </div>
        
        {/* Center Text */}
        <div className="mx-16 text-center relative z-10">
          <h1 className="text-6xl font-black text-white uppercase tracking-wider transform -skew-x-6 relative mb-8">
            <span className="absolute inset-0 text-yellow-400 transform translate-x-4 translate-y-4 blur-sm">CHOOSE YOUR PILL</span>
            <span className="relative z-10 bg-gradient-to-r from-white via-yellow-300 to-white bg-clip-text text-transparent">CHOOSE YOUR PILL</span>
            {/* GTA-style borders */}
            <div className="absolute -inset-8 border-4 border-yellow-400 transform skew-x-6 opacity-30"></div>
            <div className="absolute -inset-4 border-2 border-white transform skew-x-3 opacity-20"></div>
          </h1>
          
          {/* Directional arrows and text */}
          <div className="flex items-center justify-center space-x-8 mb-8">
            <div className="text-center">
              <div className="text-4xl text-red-400 mb-2">←</div>
              <div className="text-2xl font-black text-red-400 uppercase tracking-wider transform -skew-x-3">
                BROKE
              </div>
            </div>
            
            <div className="text-6xl text-yellow-400 animate-pulse">VS</div>
            
            <div className="text-center">
              <div className="text-4xl text-green-400 mb-2">→</div>
              <div className="text-2xl font-black text-green-400 uppercase tracking-wider transform -skew-x-3">
                THE ACE
              </div>
            </div>
          </div>
          
          {/* Choice prompt */}
          <p className="text-xl text-gray-300 font-bold uppercase tracking-wide">
            PICK YOUR DESTINY
          </p>
        </div>
        
        {/* Right Card - The Ace */}
        <div className="relative group">
          <div className="w-80 h-96 bg-gradient-to-br from-green-800 to-green-900 rounded-lg shadow-2xl border-2 border-green-500 overflow-hidden transform hover:scale-105 transition-all duration-300">
            <img
              src={rightPillImage}
              alt="Ace Choice"
              className="w-full h-full object-cover opacity-80"
            />
            
            {/* Card overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
            
            {/* Card label */}
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-green-400 font-black text-xl uppercase tracking-wider">THE ACE</h3>
              <p className="text-gray-300 text-sm">Master the game</p>
            </div>
          </div>
        </div>
        
        {/* GTA-style corner elements */}
        <div className="absolute top-8 left-8 text-red-400 font-mono text-sm transform -skew-x-12">
          <div>SYSTEM: CHOICE.EXE</div>
          <div>MODE: DESTINY_SELECT</div>
        </div>
        <div className="absolute top-8 right-8 text-green-400 font-mono text-sm text-right transform skew-x-12">
          <div>WARNING: IRREVERSIBLE</div>
          <div>CONFIRM: Y/N</div>
        </div>
        
        {/* Bottom warning */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <p className="text-yellow-400 font-mono text-sm uppercase tracking-wider animate-pulse">
            ⚠ CHOICE IS PERMANENT ⚠
          </p>
        </div>
      </div>
      
      {/* Final Welcome Section */}
      <div className="relative w-full bg-black section-transition fade-in-section">
        {/* Matrix final background */}
        <div className="absolute inset-0 bg-gradient-to-t from-green-900 via-black to-cyan-900 opacity-20 parallax-slow"></div>
        
        {/* Clean Full Width Image */}
        <div className="relative h-[120vh] w-full">
          <img
            src={finalImage}
            alt="Game Arena"
            className="w-full h-full object-cover"
          />
          
          {/* Only Gaming UI Elements on corners */}
          <div className="absolute top-8 left-8 text-green-400 font-mono text-sm z-20 transform -skew-x-6">
            <div className="bg-black bg-opacity-80 p-3 rounded border border-green-400">
              <div>STATUS: CONNECTED</div>
              <div>MATRIX: ONLINE</div>
              <div>READY: TRUE</div>
            </div>
          </div>
          
          <div className="absolute top-8 right-8 text-cyan-400 font-mono text-sm text-right z-20 transform skew-x-6">
            <div className="bg-black bg-opacity-80 p-3 rounded border border-cyan-400">
              <div>USERS: 999,999</div>
              <div>SERVER: ACTIVE</div>
              <div>PING: 0ms</div>
            </div>
          </div>
        </div>
        
        {/* Text Section Below Image */}
        <div className="relative w-full bg-black py-16 flex flex-col items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl font-black text-white uppercase tracking-wider transform -skew-x-6 relative mb-6">
              <span className="absolute inset-0 text-green-400 transform translate-x-4 translate-y-4 blur-sm">DIVE IN NEO</span>
              <span className="relative z-10 bg-gradient-to-r from-white via-green-300 to-white bg-clip-text text-transparent">DIVE IN NEO</span>
              {/* GTA-style borders */}
              <div className="absolute -inset-8 border-4 border-green-400 transform skew-x-6 opacity-30"></div>
              <div className="absolute -inset-4 border-2 border-white transform skew-x-3 opacity-20"></div>
            </h1>
            
            <h2 className="text-4xl font-black text-green-400 uppercase tracking-wide transform -skew-x-3 mb-4">
              THE GAME IS ON
            </h2>
            
            <p className="text-2xl text-white font-black uppercase tracking-wider mb-8">
              ▶ ENTER THE MATRIX OF WEALTH ◀
            </p>
            
            <button 
              onClick={handleCtaClick}
              className="relative bg-gradient-to-r from-green-500 to-cyan-500 hover:from-green-400 hover:to-cyan-400 text-black px-16 py-4 rounded-full font-black text-2xl uppercase tracking-wide transition-all transform hover:scale-110 shadow-2xl overflow-hidden mb-6"
            >
              <span className="relative z-10">JACK IN NOW</span>
              <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent opacity-30 transform -skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-700"></div>
            </button>
            
            <p className="text-green-400 font-mono text-lg animate-pulse font-bold">
              &gt; WELCOME TO THE REAL WORLD_
            </p>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 border-t-2 border-cyan-400 section-transition">
        {/* Terminal transition background */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black opacity-40 parallax-slow"></div>
        
        {/* Background effects */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-32 h-32 bg-cyan-500 rounded-full filter blur-xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-green-500 rounded-full filter blur-xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            
            {/* Brand Section */}
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-4xl font-black text-white uppercase tracking-wider transform -skew-x-3 mb-4">
                <span className="bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent">
                  CLOUTBETS
                </span>
              </h3>
              <p className="text-gray-300 text-lg mb-6 max-w-md">
                Bet on viral content. Master the trends. Dominate the social media prediction game.
              </p>
              
              {/* Tip Section */}
              <div className="bg-gray-800 border border-green-400 rounded-lg p-4 mb-4">
                <h4 className="text-green-400 font-bold uppercase tracking-wide mb-2">💰 TIP THE DEVELOPER</h4>
                <p className="text-gray-400 text-sm mb-2">Support the project on Solana:</p>
                <div className="bg-black rounded p-2 font-mono text-xs text-cyan-300 break-all">
                  2TaZDxaN1YdY6josWLoyXoURovoPY7aL2eQjKqddQrHU
                </div>
              </div>
            </div>
            
            {/* Social Links */}
            <div>
              <h4 className="text-xl font-black text-white uppercase tracking-wide mb-4 transform -skew-x-2">
                Connect
              </h4>
              <div className="space-y-3">
                <a 
                  href="https://github.com/hash88o" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  <span className="mr-3 text-xl">🔗</span>
                  GitHub: hash88o
                </a>
                <a 
                  href="https://twitter.com/hash02x" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  <span className="mr-3 text-xl"><FontAwesomeIcon icon={faXTwitter} /></span>
                  Twitter: hash02x
                </a>
                <a 
                  href="https://solscan.io/account/2TaZDxaN1YdY6josWLoyXoURovoPY7aL2eQjKqddQrHU" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center text-gray-300 hover:text-green-400 transition-colors font-semibold"
                >
                  <span className="mr-3 text-xl">⚡</span>
                  Solana Address
                </a>
              </div>
            </div>
            
            {/* Legal Links */}
            <div>
              <h4 className="text-xl font-black text-white uppercase tracking-wide mb-4 transform -skew-x-2">
                Legal
              </h4>
              <div className="space-y-3">
                <Link 
                  to="/terms" 
                  className="block text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  Terms & Conditions
                </Link>
                <Link 
                  to="/privacy" 
                  className="block text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  Privacy Policy
                </Link>
                <Link 
                  to="/disclaimer" 
                  className="block text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  Risk Disclaimer
                </Link>
                <Link 
                  to="/faq" 
                  className="block text-gray-300 hover:text-cyan-400 transition-colors font-semibold"
                >
                  FAQ
                </Link>
              </div>
            </div>
          </div>
          
          {/* Bottom Bar */}
          <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row items-center justify-between">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6 mb-4 md:mb-0">
              <div className="text-gray-400 text-sm">
                © 2025 CloutBets. All rights reserved.
              </div>
              
              {/* Powered by Solana */}
              <div className="flex items-center space-x-2 bg-gray-800 border border-purple-500 rounded-lg px-3 py-2">
                <span className="text-gray-300 text-sm font-semibold">Powered by</span>
                <img 
                  src="https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png" 
                  alt="Solana Logo" 
                  className="w-6 h-6"
                />
                <span className="text-purple-400 font-bold text-sm">SOLANA</span>
              </div>
            </div>
            
            {/* Gaming-style status */}
            <div className="flex items-center space-x-4 text-xs font-mono">
              <span className="text-green-400">STATUS: ONLINE</span>
              <span className="text-cyan-400">VERSION: 1.0.0</span>
              <span className="text-purple-400">NETWORK: MAINNET</span>
            </div>
          </div>
          
          {/* Gaming UI Corner Elements */}
          <div className="absolute bottom-4 left-4 text-cyan-400 font-mono text-xs opacity-60">
            <div>FOOTER.EXE LOADED</div>
          </div>
          <div className="absolute bottom-4 right-4 text-green-400 font-mono text-xs opacity-60">
            <div>END OF TRANSMISSION</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;

