import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, Power, Save, Shield } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { useAuth } from '@/hooks/useAuth';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const AdminSettings = () => {
  const { user } = useAuth();
  const { maintenanceSettings, designSettings, isLoading, updateMaintenanceSettings } = useSiteSettings();
  
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [allowAdmins, setAllowAdmins] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setMaintenanceEnabled(maintenanceSettings.enabled);
      setMaintenanceMessage(maintenanceSettings.message);
      setAllowAdmins(maintenanceSettings.allowAdmins);
    }
  }, [maintenanceSettings, isLoading]);

  const handleSaveMaintenance = async () => {
    setIsSaving(true);
    const result = await updateMaintenanceSettings({
      enabled: maintenanceEnabled,
      message: maintenanceMessage,
      allowAdmins: allowAdmins,
    });

    if (result.success) {
      toast.success('Maintenance settings saved!');
    } else {
      toast.error('Failed to save settings');
    }
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <AdminGuard>
        <AdminLayout title="Settings">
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
        <title>Settings - Washington Post Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Settings">
        <div className="max-w-3xl space-y-6">
          {/* Account info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Account Information
              </CardTitle>
              <CardDescription>Your admin account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-foreground font-medium">{user?.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Role</Label>
                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded">
                    Administrator
                  </span>
                </div>
                <div>
                  <Label className="text-muted-foreground">Account Created</Label>
                  <p className="text-foreground">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Site Info */}
          <Card>
            <CardHeader>
              <CardTitle>Site Information</CardTitle>
              <CardDescription>Current website configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Site Name</Label>
                  <p className="text-foreground font-medium">{designSettings.siteName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Tagline</Label>
                  <p className="text-foreground">{designSettings.tagline}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Style</Label>
                  <p className="text-foreground capitalize">{designSettings.style}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Primary Color</Label>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded border border-border"
                      style={{ backgroundColor: designSettings.primaryColor }}
                    />
                    <span className="text-foreground">{designSettings.primaryColor}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Maintenance Mode */}
          <Card className={maintenanceEnabled ? 'border-destructive' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className={`h-5 w-5 ${maintenanceEnabled ? 'text-destructive' : ''}`} />
                Maintenance Mode
              </CardTitle>
              <CardDescription>
                When enabled, visitors will see a maintenance page instead of the website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <Power className={`h-5 w-5 ${maintenanceEnabled ? 'text-destructive' : 'text-muted-foreground'}`} />
                  <div>
                    <p className="font-medium">
                      Maintenance Mode is {maintenanceEnabled ? 'ON' : 'OFF'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {maintenanceEnabled 
                        ? 'Website is currently showing maintenance page' 
                        : 'Website is live and accessible to all visitors'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={maintenanceEnabled}
                  onCheckedChange={setMaintenanceEnabled}
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="maintenanceMessage">Maintenance Message</Label>
                  <Textarea
                    id="maintenanceMessage"
                    value={maintenanceMessage}
                    onChange={(e) => setMaintenanceMessage(e.target.value)}
                    placeholder="We are currently performing scheduled maintenance..."
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    This message will be displayed to visitors during maintenance
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Allow Admin Access</p>
                    <p className="text-sm text-muted-foreground">
                      Admins can still access the website during maintenance
                    </p>
                  </div>
                  <Switch
                    checked={allowAdmins}
                    onCheckedChange={setAllowAdmins}
                  />
                </div>
              </div>

              <Button onClick={handleSaveMaintenance} disabled={isSaving}>
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save Maintenance Settings'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminSettings;
