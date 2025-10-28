import { useState, useEffect, memo } from 'react';
import { Socket } from 'socket.io-client';

interface TimerProps {
  socket: Socket;
  initialTimeInSeconds: number; 
}

function formatTime(totalSeconds: number): string {
  if (totalSeconds < 0) totalSeconds = 0;
  
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(seconds).padStart(2, '0');
  
  return `${paddedMinutes}:${paddedSeconds}`;
}

const Timer = ({ socket, initialTimeInSeconds }: TimerProps) => {
  const [remainingSeconds, setRemainingSeconds] = useState(initialTimeInSeconds);

  useEffect(() => {
    const handleTimerTick = (data: { remainingSeconds: number }) => {
      setRemainingSeconds(data.remainingSeconds);
    };

    socket.on('timer_tick', handleTimerTick);

    return () => {
      socket.off('timer_tick', handleTimerTick);
    };
  }, [socket]); 

  return (
    <div className="fixed z-1 top-[60px] right-0 text-xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight">
      <span className=" font-mono text-2xl tracking-widest">
        {formatTime(remainingSeconds)}
      </span>
    </div>
  );
};

export default memo(Timer);