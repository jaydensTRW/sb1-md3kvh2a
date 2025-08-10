import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';

interface TimeLog {
  id: string;
  userId: string;
  clockInAt: string;
  clockOutAt: string | null;
  date: string;
  duration: number | null; // in minutes
  notes?: string;
}

interface CurrentSession {
  id: string;
  userId: string;
  clockInAt: string;
}

export const useTimeTracking = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [currentSession, setCurrentSession] = useState<CurrentSession | null>(null);
  const [isClocked, setIsClocked] = useState(false);

  useEffect(() => {
    if (user) {
      loadStoredData();
    }
  }, [user]);

  const loadStoredData = async () => {
    try {
      const [storedLogs, storedSession] = await Promise.all([
        AsyncStorage.getItem('timeLogs'),
        AsyncStorage.getItem('currentSession'),
      ]);

      if (storedLogs) {
        setTimeLogs(JSON.parse(storedLogs));
      }

      if (storedSession) {
        const session = JSON.parse(storedSession);
        setCurrentSession(session);
        setIsClocked(true);
      }
    } catch (error) {
      console.error('Failed to load time tracking data:', error);
    }
  };

  const storeData = async (logs: TimeLog[], session: CurrentSession | null) => {
    try {
      await Promise.all([
        AsyncStorage.setItem('timeLogs', JSON.stringify(logs)),
        session 
          ? AsyncStorage.setItem('currentSession', JSON.stringify(session))
          : AsyncStorage.removeItem('currentSession'),
      ]);
    } catch (error) {
      console.error('Failed to store time tracking data:', error);
    }
  };

  const clockIn = useCallback(async () => {
    if (!user || isClocked) return;

    const session: CurrentSession = {
      id: Date.now().toString(),
      userId: user.id,
      clockInAt: new Date().toISOString(),
    };

    setCurrentSession(session);
    setIsClocked(true);
    await storeData(timeLogs, session);

    addNotification({
      recipientId: user.id,
      type: 'system',
      message: 'Successfully clocked in',
      readAt: null,
    });
  }, [user, isClocked, timeLogs, addNotification]);

  const clockOut = useCallback(async () => {
    if (!user || !isClocked || !currentSession) return;

    const clockOutTime = new Date().toISOString();
    const clockInTime = new Date(currentSession.clockInAt);
    const clockOutTimeObj = new Date(clockOutTime);
    const duration = Math.floor((clockOutTimeObj.getTime() - clockInTime.getTime()) / (1000 * 60));

    const newLog: TimeLog = {
      id: currentSession.id,
      userId: user.id,
      clockInAt: currentSession.clockInAt,
      clockOutAt: clockOutTime,
      date: new Date().toISOString().split('T')[0],
      duration,
    };

    const updatedLogs = [newLog, ...timeLogs];
    setTimeLogs(updatedLogs);
    setCurrentSession(null);
    setIsClocked(false);
    await storeData(updatedLogs, null);

    addNotification({
      recipientId: user.id,
      type: 'system',
      message: `Successfully clocked out. Worked ${Math.floor(duration / 60)}h ${duration % 60}m`,
      readAt: null,
    });
  }, [user, isClocked, currentSession, timeLogs, addNotification]);

  const getTimeLogs = useCallback((period: string = 'week') => {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        const dayOfWeek = now.getDay();
        startDate = new Date(now.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    return timeLogs.filter(log => new Date(log.date) >= startDate);
  }, [timeLogs]);

  const getTodayHours = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = timeLogs.filter(log => log.date === today);
    
    let totalMinutes = todayLogs.reduce((total, log) => total + (log.duration || 0), 0);
    
    // Add current session if clocked in
    if (isClocked && currentSession) {
      const now = new Date();
      const clockInTime = new Date(currentSession.clockInAt);
      const currentMinutes = Math.floor((now.getTime() - clockInTime.getTime()) / (1000 * 60));
      totalMinutes += currentMinutes;
    }
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  }, [timeLogs, isClocked, currentSession]);

  return {
    timeLogs,
    currentSession,
    isClocked,
    clockIn,
    clockOut,
    getTimeLogs,
    getTodayHours,
  };
};