import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Palette, Type, Layers, Save, RotateCcw, Upload, Sparkles, Image } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useSiteSettings, applyDesignSettings, DesignSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/integrations/supabase/client';

const availableFonts = [
  { value: 'Oswald', label: 'Oswald', type: 'headline' },
  { value: 'Playfair Display', label: 'Playfair Display', type: 'headline' },
  { value: 'Roboto Slab', label: 'Roboto Slab', type: 'headline' },
  { value: 'Montserrat', label: 'Montserrat', type: 'headline' },
  { value: 'Bebas Neue', label: 'Bebas Neue', type: 'headline' },
  { value: 'Source Sans 3', label: 'Source Sans 3', type: 'body' },
  { value: 'Inter', label: 'Inter', type: 'body' },
  { value: 'Open Sans', label: 'Open Sans', type: 'body' },
  { value: 'Lato', label: 'Lato', type: 'body' },
  { value: 'Roboto', label: 'Roboto', type: 'body' },
];

const stylePresets = [
  { value: 'modern', label: 'Modern', description: 'Clean lines, purple accents, minimalist approach' },
  { value: 'classic', label: 'Classic', description: 'Traditional news aesthetic with serif fonts' },
  { value: 'minimal', label: 'Minimal', description: 'Ultra-clean with lots of whitespace' },
  { value: 'bold', label: 'Bold', description: 'High contrast, impactful headlines' },
];

const AdminDesignSystem = () => {
  const { designSettings, isLoading, updateDesignSettings } = useSiteSettings();
  const [settings, setSettings] = useState<DesignSettings>(designSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');

  useEffect(() => {
    if (!isLoading) {
      setSettings(designSettings);
      setLogoPreview(designSettings.logoUrl || '');
    }
  }, [designSettings, isLoading]);

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateDesignSettings(settings);
    
    if (result.success) {
      applyDesignSettings(settings);
      toast.success('Design settings saved successfully!');
    } else {
      toast.error('Failed to save settings');
    }
    setIsSaving(false);
  };

  const handleReset = async () => {
    const defaultSettings: DesignSettings = {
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
    setSettings(defaultSettings);
    setLogoPreview('');
    
    const result = await updateDesignSettings(defaultSettings);
    if (result.success) {
      applyDesignSettings(defaultSettings);
      toast.success('Design settings reset to defaults');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);

      setSettings(prev => ({ ...prev, logoUrl: publicUrl }));
      setLogoPreview(publicUrl);
      toast.success('Logo uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload logo');
    }
  };

  const applyStylePreset = (style: string) => {
    const presets: Record<string, Partial<DesignSettings>> = {
      modern: {
        primaryColor: '#7c3aed',
        secondaryColor: '#0a0a0a',
        accentColor: '#a855f7',
        backgroundColor: '#faf5ff',
        headlineFont: 'Oswald',
        bodyFont: 'Source Sans 3',
      },
      classic: {
        primaryColor: '#1e3a5f',
        secondaryColor: '#2c3e50',
        accentColor: '#c9a227',
        backgroundColor: '#fdfcf7',
        headlineFont: 'Playfair Display',
        bodyFont: 'Lato',
      },
      minimal: {
        primaryColor: '#171717',
        secondaryColor: '#262626',
        accentColor: '#525252',
        backgroundColor: '#fafafa',
        headlineFont: 'Inter',
        bodyFont: 'Inter',
      },
      bold: {
        primaryColor: '#dc2626',
        secondaryColor: '#0f0f0f',
        accentColor: '#ea580c',
        backgroundColor: '#ffffff',
        headlineFont: 'Bebas Neue',
        bodyFont: 'Roboto',
      },
    };

    if (presets[style]) {
      setSettings(prev => ({ ...prev, ...presets[style], style: style as DesignSettings['style'] }));
    }
  };

  if (isLoading) {
    return (
      <AdminGuard>
        <AdminLayout title="Design System">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>Design System - WP Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Design System">
        <div className="max-w-5xl">
          <Tabs defaultValue="colors" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="colors" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Colors
              </TabsTrigger>
              <TabsTrigger value="typography" className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                Typography
              </TabsTrigger>
              <TabsTrigger value="branding" className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Branding
              </TabsTrigger>
              <TabsTrigger value="logo" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Logo
              </TabsTrigger>
              <TabsTrigger value="style" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Style
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Preview
              </TabsTrigger>
            </TabsList>

            {/* Colors Tab */}
            <TabsContent value="colors">
              <Card>
                <CardHeader>
                  <CardTitle>Color Palette</CardTitle>
                  <CardDescription>
                    Customize the main colors used throughout the website
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="primaryColor"
                          type="color"
                          value={settings.primaryColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.primaryColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
                          placeholder="#7c3aed"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Main brand color for buttons and highlights</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="secondaryColor"
                          type="color"
                          value={settings.secondaryColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, secondaryColor: e.target.value }))}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.secondaryColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, secondaryColor: e.target.value }))}
                          placeholder="#0a0a0a"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Dark color for headers and navigation</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accentColor">Accent Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="accentColor"
                          type="color"
                          value={settings.accentColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, accentColor: e.target.value }))}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.accentColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, accentColor: e.target.value }))}
                          placeholder="#a855f7"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Secondary accent for links and interactions</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="backgroundColor">Background Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="backgroundColor"
                          type="color"
                          value={settings.backgroundColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor: e.target.value }))}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.backgroundColor}
                          onChange={(e) => setSettings(prev => ({ ...prev, backgroundColor: e.target.value }))}
                          placeholder="#faf5ff"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Main page background color</p>
                    </div>
                  </div>

                  {/* Color Preview */}
                  <div className="pt-6 border-t">
                    <h4 className="font-semibold mb-4">Live Preview</h4>
                    <div className="flex flex-wrap gap-4">
                      <div 
                        className="w-24 h-24 rounded-lg shadow-md flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: settings.primaryColor }}
                      >
                        Primary
                      </div>
                      <div 
                        className="w-24 h-24 rounded-lg shadow-md flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: settings.secondaryColor }}
                      >
                        Secondary
                      </div>
                      <div 
                        className="w-24 h-24 rounded-lg shadow-md flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: settings.accentColor }}
                      >
                        Accent
                      </div>
                      <div 
                        className="w-24 h-24 rounded-lg shadow-md flex items-center justify-center text-xs font-medium border border-border"
                        style={{ backgroundColor: settings.backgroundColor }}
                      >
                        Background
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Typography Tab */}
            <TabsContent value="typography">
              <Card>
                <CardHeader>
                  <CardTitle>Typography Settings</CardTitle>
                  <CardDescription>
                    Choose fonts for headlines and body text
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Headline Font</Label>
                      <Select
                        value={settings.headlineFont}
                        onValueChange={(value) => setSettings(prev => ({ ...prev, headlineFont: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select headline font" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFonts.filter(f => f.type === 'headline').map(font => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Used for all headings and navigation</p>
                    </div>

                    <div className="space-y-2">
                      <Label>Body Font</Label>
                      <Select
                        value={settings.bodyFont}
                        onValueChange={(value) => setSettings(prev => ({ ...prev, bodyFont: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select body font" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFonts.filter(f => f.type === 'body').map(font => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Used for paragraphs and general content</p>
                    </div>
                  </div>

                  {/* Typography Preview */}
                  <div className="pt-6 border-t">
                    <h4 className="font-semibold mb-4">Typography Preview</h4>
                    <div className="space-y-4 p-6 bg-muted rounded-lg">
                      <div style={{ fontFamily: `'${settings.headlineFont}', system-ui, sans-serif` }}>
                        <p className="text-3xl font-bold">Headline Font: {settings.headlineFont}</p>
                        <p className="text-2xl font-semibold">The quick brown fox jumps over the lazy dog</p>
                      </div>
                      <hr className="border-border" />
                      <div style={{ fontFamily: `'${settings.bodyFont}', system-ui, sans-serif` }}>
                        <p className="text-lg font-medium">Body Font: {settings.bodyFont}</p>
                        <p className="text-base">The quick brown fox jumps over the lazy dog. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Branding Tab */}
            <TabsContent value="branding">
              <Card>
                <CardHeader>
                  <CardTitle>Branding Settings</CardTitle>
                  <CardDescription>
                    Configure your site name and tagline
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="siteName">Site Name</Label>
                      <Input
                        id="siteName"
                        value={settings.siteName}
                        onChange={(e) => setSettings(prev => ({ ...prev, siteName: e.target.value }))}
                        placeholder="The Washington Post"
                      />
                      <p className="text-xs text-muted-foreground">Displayed in the header and browser tab</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tagline">Tagline</Label>
                      <Input
                        id="tagline"
                        value={settings.tagline}
                        onChange={(e) => setSettings(prev => ({ ...prev, tagline: e.target.value }))}
                        placeholder="Your trusted source for breaking news"
                      />
                      <p className="text-xs text-muted-foreground">Shown below the site name in the footer</p>
                    </div>
                  </div>

                  {/* Branding Preview */}
                  <div className="pt-6 border-t">
                    <h4 className="font-semibold mb-4">Header Preview</h4>
                    <div 
                      className="p-4 rounded-lg flex items-center gap-4"
                      style={{ backgroundColor: settings.secondaryColor }}
                    >
                      {logoPreview && (
                        <img src={logoPreview} alt="Logo" className="h-10 w-auto" />
                      )}
                      <div>
                        <h2 
                          className="text-xl font-bold"
                          style={{ color: settings.primaryColor, fontFamily: `'${settings.headlineFont}', system-ui, sans-serif` }}
                        >
                          {settings.siteName}
                        </h2>
                        <p 
                          className="text-sm opacity-70"
                          style={{ color: '#fff', fontFamily: `'${settings.bodyFont}', system-ui, sans-serif` }}
                        >
                          {settings.tagline}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Logo Tab */}
            <TabsContent value="logo">
              <Card>
                <CardHeader>
                  <CardTitle>Logo Management</CardTitle>
                  <CardDescription>
                    Upload and manage your site logo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Current Logo</Label>
                      <div className="p-6 bg-secondary rounded-lg flex items-center justify-center min-h-[120px]">
                        {logoPreview ? (
                          <img 
                            src={logoPreview} 
                            alt="Current Logo" 
                            className="max-h-20 w-auto"
                          />
                        ) : (
                          <div className="text-center text-muted-foreground">
                            <Image className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No logo uploaded</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="logoUpload">Upload New Logo</Label>
                      <div className="flex gap-2">
                        <Input
                          id="logoUpload"
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="flex-1"
                        />
                        <Button variant="outline" size="icon">
                          <Upload className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Recommended: PNG or SVG with transparent background, max 500x200px
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="logoUrl">Or enter Logo URL</Label>
                      <Input
                        id="logoUrl"
                        value={settings.logoUrl}
                        onChange={(e) => {
                          setSettings(prev => ({ ...prev, logoUrl: e.target.value }));
                          setLogoPreview(e.target.value);
                        }}
                        placeholder="https://example.com/logo.png"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Style Tab */}
            <TabsContent value="style">
              <Card>
                <CardHeader>
                  <CardTitle>Website Style</CardTitle>
                  <CardDescription>
                    Choose a preset style or customize your own
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stylePresets.map((preset) => (
                      <div
                        key={preset.value}
                        onClick={() => applyStylePreset(preset.value)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          settings.style === preset.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-4 h-4 rounded-full ${
                            settings.style === preset.value ? 'bg-primary' : 'bg-muted'
                          }`} />
                          <h4 className="font-semibold">{preset.label}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">{preset.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t">
                    <h4 className="font-semibold mb-4">Current Style: {settings.style}</h4>
                    <p className="text-sm text-muted-foreground">
                      Selecting a style will apply a preset combination of colors, fonts, and visual effects. 
                      You can still customize individual settings after applying a style.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Live Preview Tab */}
            <TabsContent value="preview">
              <Card>
                <CardHeader>
                  <CardTitle>Live Theme Preview</CardTitle>
                  <CardDescription>See how your theme looks across UI components</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {/* Buttons */}
                  <div>
                    <h4 className="font-semibold mb-3">Buttons</h4>
                    <div className="flex flex-wrap gap-3">
                      <Button style={{ backgroundColor: settings.primaryColor, color: '#fff' }}>Primary</Button>
                      <Button variant="secondary" style={{ backgroundColor: settings.secondaryColor, color: '#fff' }}>Secondary</Button>
                      <Button variant="outline" style={{ borderColor: settings.primaryColor, color: settings.primaryColor }}>Outline</Button>
                      <Button variant="destructive">Destructive</Button>
                      <Button variant="ghost">Ghost</Button>
                    </div>
                  </div>

                  {/* Cards */}
                  <div>
                    <h4 className="font-semibold mb-3">Cards</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="rounded-xl border p-5 shadow-sm" style={{ borderColor: settings.primaryColor + '33' }}>
                        <h5 className="font-bold mb-1" style={{ fontFamily: `'${settings.headlineFont}', sans-serif`, color: settings.primaryColor }}>Featured Article</h5>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: `'${settings.bodyFont}', sans-serif` }}>Breaking news story with full details and analysis.</p>
                      </div>
                      <div className="rounded-xl border p-5 shadow-sm">
                        <h5 className="font-bold mb-1" style={{ fontFamily: `'${settings.headlineFont}', sans-serif` }}>Regular Card</h5>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: `'${settings.bodyFont}', sans-serif` }}>Standard content card with body text.</p>
                      </div>
                      <div className="rounded-xl p-5 shadow-sm text-white" style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}>
                        <h5 className="font-bold mb-1" style={{ fontFamily: `'${settings.headlineFont}', sans-serif` }}>Gradient Card</h5>
                        <p className="text-sm opacity-90" style={{ fontFamily: `'${settings.bodyFont}', sans-serif` }}>Premium gradient styling.</p>
                      </div>
                    </div>
                  </div>

                  {/* Nav Mock */}
                  <div>
                    <h4 className="font-semibold mb-3">Navigation Bar</h4>
                    <div className="rounded-lg p-4 flex items-center justify-between" style={{ backgroundColor: settings.secondaryColor }}>
                      <span className="font-bold text-lg" style={{ color: settings.primaryColor, fontFamily: `'${settings.headlineFont}', sans-serif` }}>
                        {settings.siteName}
                      </span>
                      <div className="flex gap-4">
                        {['Home', 'News', 'Opinion', 'Subscribe'].map((item) => (
                          <span key={item} className="text-sm cursor-pointer transition-colors" style={{ color: '#fff', fontFamily: `'${settings.bodyFont}', sans-serif` }}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Badge/Tags */}
                  <div>
                    <h4 className="font-semibold mb-3">Badges & Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: settings.primaryColor }}>Breaking</span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: settings.accentColor }}>Featured</span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium border" style={{ borderColor: settings.primaryColor, color: settings.primaryColor }}>Politics</span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">Draft</span>
                    </div>
                  </div>

                  {/* Color Swatches */}
                  <div>
                    <h4 className="font-semibold mb-3">Full Color Palette</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { name: 'Primary', color: settings.primaryColor },
                        { name: 'Secondary', color: settings.secondaryColor },
                        { name: 'Accent', color: settings.accentColor },
                        { name: 'Background', color: settings.backgroundColor },
                      ].map(({ name, color }) => (
                        <div key={name} className="rounded-lg overflow-hidden border">
                          <div className="h-16" style={{ backgroundColor: color }} />
                          <div className="p-2 text-center">
                            <p className="text-xs font-medium">{name}</p>
                            <p className="text-xs text-muted-foreground font-mono">{color}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action buttons */}
          <div className="flex items-center gap-4 mt-8">
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Defaults
            </Button>
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminDesignSystem;
