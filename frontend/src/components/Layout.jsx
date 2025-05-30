import { useWallet } from '@solana/wallet-adapter-react';
import Navbar from './Navbar';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Use our new gaming navbar */}
      <Navbar />
      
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