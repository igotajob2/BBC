import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { NotificationPrompt } from "@/components/NotificationPrompt";
import { useSiteSettings, applyDesignSettings } from "@/hooks/useSiteSettings";
import MaintenanceMode from "@/components/MaintenanceMode";
import { useEffect } from "react";

// Public pages
import Index from "./pages/Index";
import CategoryPage from "./pages/Category";
import ArticlePage from "./pages/Article";
import SearchPage from "./pages/Search";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Careers from "./pages/Careers";
import Advertise from "./pages/Advertise";
import NotFound from "./pages/NotFound";
import SubscribeNewspaper from "./pages/SubscribeNewspaper";
import LiveNews from "./pages/LiveNews";
import Newspapers from "./pages/Newspapers";
import NewspaperView from "./pages/NewspaperView";
import OpinionEditorial from "./pages/OpinionEditorial";
import Albums from "./pages/Albums";
import AlbumView from "./pages/AlbumView";
import Elections from "./pages/Elections";

// Admin pages
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminArticles from "./pages/admin/Articles";
import ArticleEditor from "./pages/admin/ArticleEditor";
import AdminCategories from "./pages/admin/Categories";
import AdminAdvertisements from "./pages/admin/Advertisements";
import AdminSettings from "./pages/admin/Settings";
import AdminDesignSystem from "./pages/admin/DesignSystem";
import AdminSubscriptions from "./pages/admin/Subscriptions";
import AdminLiveUpdates from "./pages/admin/LiveUpdates";
import AdminNewspapers from "./pages/admin/Newspapers";
import AdminPolls from "./pages/admin/Polls";
import AdminUsers from "./pages/admin/Users";
import AdminLogs from "./pages/admin/Logs";
import AdminSignup from "./pages/admin/Signup";
import AdminPageEditor from "./pages/admin/PageEditor";
import AdminBanners from "./pages/admin/Banners";
import AdminAlbums from "./pages/admin/Albums";
import AdminElections from "./pages/admin/Elections";

const queryClient = new QueryClient();

// Wrapper to handle maintenance mode and design settings
const AppContent = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { designSettings, maintenanceSettings, isLoading } = useSiteSettings();

  // Apply design settings
  useEffect(() => {
    if (!isLoading) {
      applyDesignSettings(designSettings);
    }
  }, [designSettings, isLoading]);

  // Check if on admin route
  const isAdminRoute = location.pathname.startsWith('/admin');

  // Show maintenance mode for public routes when enabled
  if (!isLoading && maintenanceSettings.enabled && !isAdminRoute) {
    // Allow admins to bypass if setting is enabled
    if (maintenanceSettings.allowAdmins && user) {
      // User is logged in, check if they're an admin (they can access)
    } else if (!maintenanceSettings.allowAdmins || !user) {
      return <MaintenanceMode message={maintenanceSettings.message} />;
    }
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Index />} />
      <Route path="/category/:slug" element={<CategoryPage />} />
      <Route path="/article/:slug" element={<ArticlePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/careers" element={<Careers />} />
      <Route path="/advertise" element={<Advertise />} />
      <Route path="/subscribe" element={<SubscribeNewspaper />} />
      <Route path="/live-news" element={<LiveNews />} />
      <Route path="/newspapers" element={<Newspapers />} />
      <Route path="/newspaper/:id" element={<NewspaperView />} />
      <Route path="/opinion" element={<OpinionEditorial />} />
      <Route path="/albums" element={<Albums />} />
      <Route path="/album/:slug" element={<AlbumView />} />
      <Route path="/elections" element={<Elections />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/signup" element={<AdminSignup />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/articles" element={<AdminArticles />} />
      <Route path="/admin/articles/new" element={<ArticleEditor />} />
      <Route path="/admin/articles/:id" element={<ArticleEditor />} />
      <Route path="/admin/categories" element={<AdminCategories />} />
      <Route path="/admin/advertisements" element={<AdminAdvertisements />} />
      <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
      <Route path="/admin/live-updates" element={<AdminLiveUpdates />} />
      <Route path="/admin/newspapers" element={<AdminNewspapers />} />
      <Route path="/admin/polls" element={<AdminPolls />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/logs" element={<AdminLogs />} />
      <Route path="/admin/design-system" element={<AdminDesignSystem />} />
      <Route path="/admin/settings" element={<AdminSettings />} />
      <Route path="/admin/page-editor" element={<AdminPageEditor />} />
      <Route path="/admin/banners" element={<AdminBanners />} />
      
      <Route path="/admin/albums" element={<AdminAlbums />} />
      <Route path="/admin/elections" element={<AdminElections />} />

      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <HelmetProvider>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <NotificationPrompt />
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <AppContent />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </HelmetProvider>
);

export default App;
