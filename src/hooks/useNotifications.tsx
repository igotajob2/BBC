import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type PermissionStatus = 'default' | 'granted' | 'denied' | 'unsupported';

interface UseNotificationsReturn {
  permission: PermissionStatus;
  isSubscribed: boolean;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
  subscribe: () => Promise<void>;
  unsubscribe: () => Promise<void>;
}

// VAPID public key would typically come from environment variables
// For demo purposes, we'll use a placeholder
const VAPID_PUBLIC_KEY = 'YOUR_VAPID_PUBLIC_KEY';

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<PermissionStatus>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if notifications are supported
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setPermission('unsupported');
      return;
    }

    setPermission(Notification.permission as PermissionStatus);

    // Check if already subscribed (using localStorage as a simple check)
    const subscribed = localStorage.getItem('notificationsSubscribed') === 'true';
    setIsSubscribed(subscribed && Notification.permission === 'granted');
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast.error('Notifications are not supported in your browser');
      return;
    }

    setIsLoading(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result as PermissionStatus);
      
      if (result === 'granted') {
        toast.success('Notifications enabled! You\'ll receive breaking news alerts.');
        await subscribe();
      } else if (result === 'denied') {
        toast.error('Notifications blocked. You can enable them in browser settings.');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('Failed to request notification permission');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const subscribe = useCallback(async () => {
    if (Notification.permission !== 'granted') {
      return;
    }

    setIsLoading(true);
    try {
      // For a full implementation, you would register a service worker
      // and get a push subscription. For now, we'll simulate this.
      
      // Store subscription status locally and in database
      localStorage.setItem('notificationsSubscribed', 'true');
      
      // Store a simple record in the database
      const { error } = await supabase
        .from('notification_subscriptions')
        .upsert({
          endpoint: `browser-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          p256dh: 'placeholder-key',
          auth: 'placeholder-auth',
          user_agent: navigator.userAgent,
          is_active: true,
        }, {
          onConflict: 'endpoint'
        });

      if (error) {
        console.error('Error saving subscription:', error);
      }

      setIsSubscribed(true);
      toast.success('You\'re now subscribed to breaking news alerts!');
    } catch (error) {
      console.error('Error subscribing:', error);
      toast.error('Failed to subscribe to notifications');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const unsubscribe = useCallback(async () => {
    setIsLoading(true);
    try {
      localStorage.setItem('notificationsSubscribed', 'false');
      setIsSubscribed(false);
      toast.success('Unsubscribed from notifications');
    } catch (error) {
      console.error('Error unsubscribing:', error);
      toast.error('Failed to unsubscribe');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    permission,
    isSubscribed,
    isLoading,
    requestPermission,
    subscribe,
    unsubscribe,
  };
}
