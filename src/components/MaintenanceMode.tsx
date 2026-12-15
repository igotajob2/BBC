import { AlertTriangle, Wrench } from 'lucide-react';

interface MaintenanceModeProps {
  message: string;
}

const MaintenanceMode = ({ message }: MaintenanceModeProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary to-background flex items-center justify-center p-4">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Icon */}
        <div className="relative">
          <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <Wrench className="w-12 h-12 text-primary animate-pulse" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-accent" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="font-headline text-4xl font-bold text-foreground">
            Under Maintenance
          </h1>
          <p className="text-lg text-muted-foreground">
            We'll be back shortly
          </p>
        </div>

        {/* Message */}
        <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border">
          <p className="text-foreground leading-relaxed">
            {message}
          </p>
        </div>

        {/* Progress indicator */}
        <div className="space-y-2">
          <div className="flex justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-sm text-muted-foreground">
            Working on improvements...
          </p>
        </div>

        {/* Footer */}
        <div className="pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground">
            If you need immediate assistance, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceMode;
