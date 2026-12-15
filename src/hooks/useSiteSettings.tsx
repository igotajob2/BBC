import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { rebrandContent } from '@/lib/rebrand';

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
  primaryColor: '#b8860b',
  secondaryColor: '#0a0a0a',
  accentColor: '#d4af37',
  // Empty means the theme's own monochrome background stays in control.
  backgroundColor: '',
  siteName: 'BBC',
  tagline: 'British Broadcasting Corporation',
  logoUrl: '',
  headlineFont: 'Playfair Display',
  bodyFont: 'Source Sans 3',
  style: 'classic',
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
          setDesignSettings(rebrandContent({ ...defaultDesignSettings, ...(setting.value as unknown as DesignSettings) }));
        } else if (setting.key === 'maintenance_mode') {
          setMaintenanceSettings(rebrandContent({ ...defaultMaintenanceSettings, ...(setting.value as unknown as MaintenanceSettings) }));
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

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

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

// Apply design settings to document.
// The palette is intentionally locked in index.css: black / white / gold only.
// Stored colour values from the database are never written back to the root,
// so an older project's purple settings cannot reintroduce a different brand.
export const applyDesignSettings = (settings: DesignSettings) => {
  const root = document.documentElement;

  for (const variable of ['--primary', '--accent', '--secondary', '--background', '--foreground', '--muted-foreground']) {
    root.style.removeProperty(variable);
  }

  // Apply fonts
  root.style.setProperty('--font-headline', `'${settings.headlineFont}', system-ui, sans-serif`);
  root.style.setProperty('--font-body', `'${settings.bodyFont}', system-ui, sans-serif`);
};
