import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';

interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  type: 'vacation' | 'sick' | 'personal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  createdAt: string;
  updatedAt: string;
}

export const useLeaveRequests = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    if (user) {
      loadStoredRequests();
    }
  }, [user]);

  const loadStoredRequests = async () => {
    try {
      const stored = await AsyncStorage.getItem('leaveRequests');
      if (stored) {
        setLeaveRequests(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load leave requests:', error);
    }
  };

  const storeRequests = async (requests: LeaveRequest[]) => {
    try {
      await AsyncStorage.setItem('leaveRequests', JSON.stringify(requests));
    } catch (error) {
      console.error('Failed to store leave requests:', error);
    }
  };

  const submitLeaveRequest = useCallback(async (requestData: {
    startDate: string;
    endDate: string;
    type: 'vacation' | 'sick' | 'personal';
    reason: string;
  }) => {
    if (!user) throw new Error('User not authenticated');

    const newRequest: LeaveRequest = {
      id: Date.now().toString(),
      userId: user.id,
      ...requestData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedRequests = [newRequest, ...leaveRequests];
    setLeaveRequests(updatedRequests);
    await storeRequests(updatedRequests);

    // Send notification to admin
    addNotification({
      recipientId: 'admin', // In real app, get admin IDs
      type: 'system',
      message: `New leave request from ${user.name}`,
      readAt: null,
    });
  }, [user, leaveRequests, addNotification]);

  const approveLeaveRequest = useCallback(async (requestId: string) => {
    if (!user || user.role !== 'admin') return;

    const updatedRequests = leaveRequests.map(request => 
      request.id === requestId
        ? { 
            ...request, 
            status: 'approved' as const, 
            approverId: user.id,
            updatedAt: new Date().toISOString(),
          }
        : request
    );

    setLeaveRequests(updatedRequests);
    await storeRequests(updatedRequests);

    const request = leaveRequests.find(r => r.id === requestId);
    if (request) {
      addNotification({
        recipientId: request.userId,
        type: 'leave_approved',
        message: `Your ${request.type} leave request has been approved`,
        readAt: null,
      });
    }
  }, [user, leaveRequests, addNotification]);

  const rejectLeaveRequest = useCallback(async (requestId: string) => {
    if (!user || user.role !== 'admin') return;

    const updatedRequests = leaveRequests.map(request => 
      request.id === requestId
        ? { 
            ...request, 
            status: 'rejected' as const, 
            approverId: user.id,
            updatedAt: new Date().toISOString(),
          }
        : request
    );

    setLeaveRequests(updatedRequests);
    await storeRequests(updatedRequests);

    const request = leaveRequests.find(r => r.id === requestId);
    if (request) {
      addNotification({
        recipientId: request.userId,
        type: 'leave_rejected',
        message: `Your ${request.type} leave request has been rejected`,
        readAt: null,
      });
    }
  }, [user, leaveRequests, addNotification]);

  return {
    leaveRequests,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
  };
};