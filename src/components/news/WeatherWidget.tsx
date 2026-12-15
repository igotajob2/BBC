import { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, CloudSnow, Wind, Thermometer, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface WeatherData {
  location: string;
  temperature: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';
  humidity: number;
  windSpeed: number;
  high: number;
  low: number;
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate weather data - in production, this would call a weather API
    const simulateWeather = () => {
      const conditions: WeatherData['condition'][] = ['sunny', 'cloudy', 'rainy', 'snowy', 'windy'];
      const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'San Francisco'];
      
      const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
      const baseTemp = randomCondition === 'snowy' ? 25 : randomCondition === 'sunny' ? 75 : 55;
      
      setWeather({
        location: cities[Math.floor(Math.random() * cities.length)],
        temperature: baseTemp + Math.floor(Math.random() * 15),
        condition: randomCondition,
        humidity: 40 + Math.floor(Math.random() * 40),
        windSpeed: 5 + Math.floor(Math.random() * 20),
        high: baseTemp + 10 + Math.floor(Math.random() * 5),
        low: baseTemp - 10 + Math.floor(Math.random() * 5),
      });
      setLoading(false);
    };

    simulateWeather();
    
    // Update every 5 minutes
    const interval = setInterval(simulateWeather, 300000);
    return () => clearInterval(interval);
  }, []);

  const getWeatherIcon = (condition: WeatherData['condition']) => {
    const iconClass = "h-10 w-10";
    switch (condition) {
      case 'sunny':
        return <Sun className={`${iconClass} text-yellow-500`} />;
      case 'cloudy':
        return <Cloud className={`${iconClass} text-gray-400`} />;
      case 'rainy':
        return <CloudRain className={`${iconClass} text-blue-400`} />;
      case 'snowy':
        return <CloudSnow className={`${iconClass} text-blue-200`} />;
      case 'windy':
        return <Wind className={`${iconClass} text-gray-500`} />;
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-card to-muted/30 border-border/50">
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-muted rounded w-24"></div>
            <div className="h-10 bg-muted rounded w-20"></div>
            <div className="h-4 bg-muted rounded w-32"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weather) return null;

  return (
    <Card className="bg-gradient-to-br from-card to-muted/30 border-border/50 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4" />
          {weather.location}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getWeatherIcon(weather.condition)}
            <div>
              <div className="text-3xl font-bold text-foreground">
                {weather.temperature}°F
              </div>
              <div className="text-sm text-muted-foreground capitalize">
                {weather.condition}
              </div>
            </div>
          </div>
          <div className="text-right space-y-1 text-sm">
            <div className="flex items-center justify-end gap-1 text-muted-foreground">
              <Thermometer className="h-3 w-3" />
              <span>H: {weather.high}° L: {weather.low}°</span>
            </div>
            <div className="flex items-center justify-end gap-1 text-muted-foreground">
              <Wind className="h-3 w-3" />
              <span>{weather.windSpeed} mph</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}