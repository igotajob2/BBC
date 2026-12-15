import { useState, useEffect } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';

export function NotificationPrompt() {
  const { permission, isSubscribed, isLoading, requestPermission, unsubscribe } = useNotifications();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if user has already dismissed the prompt
    const dismissed = localStorage.getItem('notificationPromptDismissed');
    if (dismissed) {
      setIsDismissed(true);
      return;
    }

    // Show prompt after a short delay (for better UX)
    const timer = setTimeout(() => {
      if (permission === 'default') {
        setShowPrompt(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [permission]);

  const handleDismiss = () => {
    setShowPrompt(false);
    setIsDismissed(true);
    localStorage.setItem('notificationPromptDismissed', 'true');
  };

  const handleEnable = async () => {
    await requestPermission();
    setShowPrompt(false);
    localStorage.setItem('notificationPromptDismissed', 'true');
  };

  // Don't show if already granted, denied, unsupported, or dismissed
  if (!showPrompt || isDismissed || permission !== 'default') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-card border border-border rounded-xl shadow-xl p-4 max-w-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 p-2 bg-primary/10 rounded-lg">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground mb-1">
              Get Breaking News Alerts
            </h4>
            <p className="text-sm text-muted-foreground mb-3">
              Stay informed with instant notifications for breaking news and important updates.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleEnable}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'Enabling...' : 'Enable'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDismiss}
              >
                Not Now
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Compact notification toggle for header
export function NotificationToggle() {
  const { permission, isSubscribed, isLoading, requestPermission, unsubscribe } = useNotifications();

  if (permission === 'unsupported') {
    return null;
  }

  const handleClick = async () => {
    if (permission === 'default') {
      await requestPermission();
    } else if (isSubscribed) {
      await unsubscribe();
    } else {
      await requestPermission();
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      disabled={isLoading || permission === 'denied'}
      className={cn(
        "text-secondary-foreground hover:text-primary relative",
        isSubscribed && "text-primary"
      )}
      title={
        permission === 'denied'
          ? 'Notifications blocked in browser settings'
          : isSubscribed
          ? 'Notifications enabled'
          : 'Enable notifications'
      }
    >
      {isSubscribed ? (
        <Bell className="h-5 w-5" />
      ) : (
        <BellOff className="h-5 w-5" />
      )}
      {isSubscribed && (
        <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" />
      )}
    </Button>
  );
}
