import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface CountdownTimerProps {
  targetDate?: Date;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate }) => {
  const { t } = useTranslation();
  
  // Set default target to 3 days from now if not provided
  const calculateTarget = () => {
    if (targetDate) return targetDate;
    const date = new Date();
    date.setDate(date.getDate() + 3);
    date.setHours(date.getHours() + 4);
    date.setMinutes(date.getMinutes() + 12);
    return date;
  };

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const target = calculateTarget();

    const updateTimer = () => {
      const difference = +target - +new Date();
      
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      });
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);

    return () => clearInterval(intervalId);
  }, [targetDate]);

  const padZero = (num: number) => {
    return num.toString().padStart(2, '0');
  };

  return (
    <div className="countdown-timer flex">
      <div className="timer-segment flex-column">
        <span className="timer-label">{t('days')}</span>
        <span className="timer-number">{padZero(timeLeft.days)}</span>
      </div>
      <span className="timer-colon">:</span>
      <div className="timer-segment flex-column">
        <span className="timer-label">{t('hours')}</span>
        <span className="timer-number">{padZero(timeLeft.hours)}</span>
      </div>
      <span className="timer-colon">:</span>
      <div className="timer-segment flex-column">
        <span className="timer-label">{t('minutes')}</span>
        <span className="timer-number">{padZero(timeLeft.minutes)}</span>
      </div>
      <span className="timer-colon">:</span>
      <div className="timer-segment flex-column">
        <span className="timer-label">{t('seconds')}</span>
        <span className="timer-number">{padZero(timeLeft.seconds)}</span>
      </div>
    </div>
  );
};

export default CountdownTimer;
