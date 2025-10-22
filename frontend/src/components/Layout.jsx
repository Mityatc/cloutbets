import { useWallet } from '@solana/wallet-adapter-react';
import Navbar from './Navbar';
import UserProfile from './UserProfile';

function Layout({ children, user, isAuthenticated, onLogout }) {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Use our new gaming navbar */}
      <Navbar user={user} isAuthenticated={isAuthenticated} onLogout={onLogout} />
      
      {/* Add proper spacing for fixed navbar */}
      <div className="pt-20">
        <main>
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout; 