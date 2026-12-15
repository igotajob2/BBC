import { Calendar, Clock, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';

// Washington, D.C. timezone
const WASHINGTON_TIMEZONE = 'America/New_York';
const WASHINGTON_LOCATION = 'Washington, D.C.';

export function DateTimeWidget() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: WASHINGTON_TIMEZONE,
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: WASHINGTON_TIMEZONE,
    });
  };

  const getTimezoneAbbr = () => {
    return new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
      timeZone: WASHINGTON_TIMEZONE,
    }).formatToParts(currentTime).find(part => part.type === 'timeZoneName')?.value || '';
  };

  return (
    <div className="bg-gradient-to-br from-secondary to-secondary/80 rounded-xl p-4 text-secondary-foreground">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium uppercase tracking-wider text-primary">Today</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>{WASHINGTON_LOCATION}</span>
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-lg font-semibold">{formatDate(currentTime)}</p>
        <div className="flex items-center justify-between text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3" />
            <span className="font-mono text-sm">{formatTime(currentTime)}</span>
          </div>
          <span className="text-xs font-medium bg-primary/10 px-2 py-0.5 rounded">
            {getTimezoneAbbr()}
          </span>
        </div>
      </div>
    </div>
  );
}
