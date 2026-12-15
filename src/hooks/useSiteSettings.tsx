import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export interface DesignSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  siteName: string;
  tagline: string;
  logoUrl: string;
  headlineFont: string;
  bodyFont: string;
  style: 'modern' | 'classic' | 'minimal' | 'bold';
}

export interface MaintenanceSettings {
  enabled: boolean;
  message: string;
  allowAdmins: boolean;
}

const defaultDesignSettings: DesignSettings = {
  primaryColor: '#7c3aed',
  secondaryColor: '#0a0a0a',
  accentColor: '#a855f7',
  backgroundColor: '#faf5ff',
  siteName: 'The Washington Post',
  tagline: 'Your trusted source for breaking news',
  logoUrl: '',
  headlineFont: 'Oswald',
  bodyFont: 'Source Sans 3',
  style: 'modern',
};

const defaultMaintenanceSettings: MaintenanceSettings = {
  enabled: false,
  message: 'We are currently performing scheduled maintenance. Please check back soon.',
  allowAdmins: true,
};

export const useSiteSettings = () => {
  const [designSettings, setDesignSettings] = useState<DesignSettings>(defaultDesignSettings);
  const [maintenanceSettings, setMaintenanceSettings] = useState<MaintenanceSettings>(defaultMaintenanceSettings);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('key, value');

      if (error) throw error;

      data?.forEach((setting) => {
        if (setting.key === 'design_system') {
          setDesignSettings({ ...defaultDesignSettings, ...(setting.value as unknown as DesignSettings) });
        } else if (setting.key === 'maintenance_mode') {
          setMaintenanceSettings({ ...defaultMaintenanceSettings, ...(setting.value as unknown as MaintenanceSettings) });
        }
      });
    } catch (error) {
      console.error('Error fetching site settings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateDesignSettings = async (newSettings: DesignSettings) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ value: newSettings as unknown as Json, updated_at: new Date().toISOString() })
        .eq('key', 'design_system');

      if (error) throw error;
      setDesignSettings(newSettings);
      return { success: true };
    } catch (error) {
      console.error('Error updating design settings:', error);
      return { success: false, error };
    }
  };

  const updateMaintenanceSettings = async (newSettings: MaintenanceSettings) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ value: newSettings as unknown as Json, updated_at: new Date().toISOString() })
        .eq('key', 'maintenance_mode');

      if (error) throw error;
      setMaintenanceSettings(newSettings);
      return { success: true };
    } catch (error) {
      console.error('Error updating maintenance settings:', error);
      return { success: false, error };
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    designSettings,
    maintenanceSettings,
    isLoading,
    updateDesignSettings,
    updateMaintenanceSettings,
    refetch: fetchSettings,
  };
};

// Helper function to convert hex to HSL
export const hexToHsl = (hex: string): string | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

// Calculate perceived brightness (0-1) so text stays readable on any custom background
const isLightColor = (hex: string): boolean => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return true;
  const [r, g, b] = [result[1], result[2], result[3]].map((value) => parseInt(value, 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.5;
};

// Apply design settings to document
export const applyDesignSettings = (settings: DesignSettings) => {
  const root = document.documentElement;

  const primaryHsl = hexToHsl(settings.primaryColor);
  const accentHsl = hexToHsl(settings.accentColor);
  const secondaryHsl = hexToHsl(settings.secondaryColor);
  const backgroundHsl = hexToHsl(settings.backgroundColor);

  if (primaryHsl) root.style.setProperty('--primary', primaryHsl);
  if (accentHsl) root.style.setProperty('--accent', accentHsl);
  if (secondaryHsl) root.style.setProperty('--secondary', secondaryHsl);
  if (backgroundHsl) root.style.setProperty('--background', backgroundHsl);

  // Keep foreground readable when a custom background is applied on top of a theme
  if (isLightColor(settings.backgroundColor)) {
    root.style.setProperty('--foreground', '270 20% 8%');
    root.style.setProperty('--muted-foreground', '270 10% 40%');
  } else {
    root.style.setProperty('--foreground', '270 5% 95%');
    root.style.setProperty('--muted-foreground', '270 10% 70%');
  }

  // Apply fonts
  root.style.setProperty('--font-headline', `'${settings.headlineFont}', system-ui, sans-serif`);
  root.style.setProperty('--font-body', `'${settings.bodyFont}', system-ui, sans-serif`);
};
