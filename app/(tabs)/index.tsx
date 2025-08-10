import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useTimeTracking } from '@/hooks/useTimeTracking';
import { Play, Square, Clock, Calendar } from 'lucide-react-native';

export default function HomeScreen() {
  const { user } = useAuth();
  const { 
    isClocked, 
    currentSession, 
    clockIn, 
    clockOut, 
    getTodayHours 
  } = useTimeTracking();
  
  const [todayHours, setTodayHours] = useState('0:00');

  useEffect(() => {
    const updateHours = () => {
      const hours = getTodayHours();
      setTodayHours(hours);
    };
    
    updateHours();
    const interval = setInterval(updateHours, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, [getTodayHours]);

  const handleClockAction = async () => {
    try {
      if (isClocked) {
        await clockOut();
      } else {
        await clockIn();
      }
    } catch (error) {
      console.error('Clock action failed:', error);
    }
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning, {user?.name}</Text>
          <Text style={styles.time}>{getCurrentTime()}</Text>
        </View>

        <View style={styles.clockCard}>
          <View style={styles.clockStatus}>
            <Clock size={24} color={isClocked ? '#10B981' : '#6B7280'} />
            <Text style={[styles.statusText, isClocked && styles.statusActive]}>
              {isClocked ? 'Clocked In' : 'Clocked Out'}
            </Text>
          </View>
          
          {currentSession && (
            <Text style={styles.sessionInfo}>
              Started at {new Date(currentSession.clockInAt).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
          )}

          <TouchableOpacity 
            style={[styles.clockButton, isClocked && styles.clockButtonActive]}
            onPress={handleClockAction}
          >
            {isClocked ? (
              <Square size={32} color="#FFFFFF" />
            ) : (
              <Play size={32} color="#FFFFFF" />
            )}
            <Text style={styles.clockButtonText}>
              {isClocked ? 'Clock Out' : 'Clock In'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Today's Hours</Text>
          <Text style={styles.hoursDisplay}>{todayHours}</Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <Calendar size={20} color="#3B82F6" />
            <Text style={styles.actionText}>Request Leave</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Clock size={20} color="#3B82F6" />
            <Text style={styles.actionText}>View Time Logs</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
  },
  time: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  clockCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  clockStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
    color: '#6B7280',
  },
  statusActive: {
    color: '#10B981',
  },
  sessionInfo: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  clockButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 50,
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  clockButtonActive: {
    backgroundColor: '#EF4444',
  },
  clockButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  hoursDisplay: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
  },
  quickActions: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginLeft: 12,
  },
});