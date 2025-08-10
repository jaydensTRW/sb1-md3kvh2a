import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTimeTracking } from '@/hooks/useTimeTracking';
import { Clock, Calendar as CalendarIcon } from 'lucide-react-native';

export default function TimeScreen() {
  const { getTimeLogs, currentSession, isClocked } = useTimeTracking();
  const [timeLogs, setTimeLogs] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  useEffect(() => {
    const logs = getTimeLogs(selectedPeriod);
    setTimeLogs(logs);
  }, [selectedPeriod, getTimeLogs]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}:${mins.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalHours = timeLogs.reduce((total, log) => total + (log.duration || 0), 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Time Tracking</Text>
        {isClocked && currentSession && (
          <View style={styles.currentStatus}>
            <Clock size={16} color="#10B981" />
            <Text style={styles.statusText}>
              Active since {formatTime(currentSession.clockInAt)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.periodSelector}>
        {['day', 'week', 'month'].map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              selectedPeriod === period && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period)}
          >
            <Text style={[
              styles.periodText,
              selectedPeriod === period && styles.periodTextActive
            ]}>
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Total Hours ({selectedPeriod})</Text>
        <Text style={styles.summaryValue}>{formatDuration(totalHours)}</Text>
      </View>

      <ScrollView style={styles.logsList}>
        <Text style={styles.sectionTitle}>Recent Time Logs</Text>
        
        {timeLogs.length === 0 ? (
          <View style={styles.emptyState}>
            <CalendarIcon size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>No time logs for this period</Text>
          </View>
        ) : (
          timeLogs.map((log) => (
            <View key={log.id} style={styles.logItem}>
              <View style={styles.logHeader}>
                <Text style={styles.logDate}>{formatDate(log.date)}</Text>
                {log.duration && (
                  <Text style={styles.logDuration}>
                    {formatDuration(log.duration)}
                  </Text>
                )}
              </View>
              
              <View style={styles.logTimes}>
                <Text style={styles.timeLabel}>
                  In: {formatTime(log.clockInAt)}
                </Text>
                {log.clockOutAt && (
                  <Text style={styles.timeLabel}>
                    Out: {formatTime(log.clockOutAt)}
                  </Text>
                )}
              </View>
              
              {log.notes && (
                <Text style={styles.logNotes}>{log.notes}</Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  currentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#10B981',
    marginLeft: 6,
    fontWeight: '500',
  },
  periodSelector: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  periodTextActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000000',
  },
  logsList: {
    flex: 1,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
  logItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  logDuration: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  logTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  logNotes: {
    fontSize: 14,
    color: '#4B5563',
    fontStyle: 'italic',
  },
});