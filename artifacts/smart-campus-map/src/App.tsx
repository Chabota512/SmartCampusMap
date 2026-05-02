import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/lib/queryClient";
import { AuthProvider, useAuthModal } from "@/contexts/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { BottomNav } from "@/components/BottomNav";
import { AppBar } from "@/components/AppBar";
import { useAuth } from "@/hooks/useAuth";
import LandingPage from "@/pages/LandingPage";
import DashboardPage from "@/pages/DashboardPage";
import MapPage from "@/pages/MapPage";
import RoomsPage from "@/pages/RoomsPage";
import BusinessesPage from "@/pages/BusinessesPage";
import EventsPage from "@/pages/EventsPage";
import ProfilePage from "@/pages/ProfilePage";
import SettingsPage from "@/pages/SettingsPage";
import AdminPage from "@/pages/AdminPage";
import MyBusinessPage from "@/pages/MyBusinessPage";
import MyEventsPage from "@/pages/MyEventsPage";
import BusinessSetupPage from "@/pages/BusinessSetupPage";
import NotificationsPage from "@/pages/NotificationsPage";
import HistoryPage from "@/pages/HistoryPage";

type Page =
  | "landing"
  | "dashboard"
  | "map"
  | "rooms"
  | "businesses"
  | "events"
  | "profile"
  | "settings"
  | "admin"
  | "my-business"
  | "my-events"
  | "business-setup"
  | "notifications"
  | "history";

interface PageConfig {
  title: string;
  subtitle?: string;
  back?: Page;
  isMain?: boolean;
}

const PAGE_CONFIG: Record<Page, PageConfig> = {
  landing:          { title: "" },
  dashboard:        { title: "CBU Navigator", subtitle: "Copperbelt University", isMain: true },
  map:              { title: "Campus Map", isMain: true },
  rooms:            { title: "Study Rooms", isMain: true },
  businesses:       { title: "Campus Shops", isMain: true },
  events:           { title: "Events", isMain: true },
  profile:          { title: "My Profile", isMain: true },
  settings:         { title: "Settings", back: "profile" },
  admin:            { title: "Admin Panel", back: "profile" },
  "my-business":    { title: "My Business", back: "profile" },
  "my-events":      { title: "My Events", back: "profile" },
  "business-setup": { title: "Register Business", back: "my-business" },
  notifications:    { title: "Notifications", back: "dashboard" },
  history:          { title: "History", back: "profile" },
};

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const { isAuthModalOpen, openAuthModal, closeAuthModal } = useAuthModal();
  const { user, isAuthenticated } = useAuth();

  const navigate = (page: Page) => setCurrentPage(page);

  const config = PAGE_CONFIG[currentPage];
  const showAppBar = currentPage !== "landing";
  const showNav = currentPage !== "landing";

  const renderPage = () => {
    switch (currentPage) {
      case "landing":
        return <LandingPage onGetStarted={() => navigate("dashboard")} />;
      case "dashboard":
        return (
          <DashboardPage
            onNavigateToMap={() => navigate("map")}
            onNavigateToRooms={() => navigate("rooms")}
            onNavigateToBusinesses={() => navigate("businesses")}
            onNavigateToEvents={() => navigate("events")}
          />
        );
      case "map":
        return <MapPage />;
      case "rooms":
        return <RoomsPage />;
      case "businesses":
        return <BusinessesPage />;
      case "events":
        return <EventsPage />;
      case "profile":
        return (
          <ProfilePage
            onBack={() => navigate("dashboard")}
            onNavigateToAdmin={() => navigate("admin")}
            onNavigateToMyBusiness={() => navigate("my-business")}
            onNavigateToMyEvents={() => navigate("my-events")}
            onNavigateToHistory={() => navigate("history")}
            onNavigateToSettings={() => navigate("settings")}
          />
        );
      case "settings":
        return <SettingsPage onBack={() => navigate("profile")} />;
      case "admin":
        return <AdminPage onBack={() => navigate("profile")} />;
      case "my-business":
        return (
          <MyBusinessPage
            onNavigateToProfile={() => navigate("profile")}
            onNavigateToSetup={() => navigate("business-setup")}
            onBack={() => navigate("profile")}
          />
        );
      case "my-events":
        return <MyEventsPage onBack={() => navigate("profile")} />;
      case "business-setup":
        return <BusinessSetupPage onBack={() => navigate("my-business")} />;
      case "notifications":
        return (
          <NotificationsPage
            onBack={() => navigate("dashboard")}
            onNavigate={(page: string) => navigate(page as Page)}
          />
        );
      case "history":
        return <HistoryPage onBack={() => navigate("profile")} />;
      default:
        return (
          <DashboardPage
            onNavigateToMap={() => navigate("map")}
            onNavigateToRooms={() => navigate("rooms")}
            onNavigateToBusinesses={() => navigate("businesses")}
            onNavigateToEvents={() => navigate("events")}
          />
        );
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground">
      {showAppBar && (
        <AppBar
          title={config.title}
          subtitle={config.subtitle}
          onBack={config.back ? () => navigate(config.back!) : undefined}
          isMain={config.isMain}
          onNotifications={config.isMain ? () => navigate("notifications") : undefined}
        />
      )}
      <div key={currentPage} className="flex-1 overflow-hidden relative page-enter">
        {renderPage()}
      </div>
      {showNav && (
        <BottomNav
          currentPage={currentPage}
          onNavigate={navigate}
          onOpenAuth={openAuthModal}
          isAuthenticated={isAuthenticated}
          userRole={user?.role}
        />
      )}
      <AuthModal
        open={isAuthModalOpen}
        onOpenChange={(open) => { if (!open) closeAuthModal(); else openAuthModal(); }}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppContent />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
