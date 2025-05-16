import { useState, useEffect } from 'react';

function CountdownTimer({ endTime, onExpired }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endTime) - new Date();
      
      if (difference <= 0) {
        setIsExpired(true);
        if (onExpired) onExpired();
        return '00:00:00';
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining === '00:00:00') {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, onExpired]);

  return (
    <div className={`text-lg font-semibold ${
      isExpired 
        ? 'text-gray-400' 
        : 'text-white'
    }`}>
      {isExpired ? 'Pool Ended' : timeLeft}
    </div>
  );
}

export default CountdownTimer; 