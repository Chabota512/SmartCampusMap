import { Home, Map, DoorOpen, Store, Calendar, User, Settings, Briefcase, CalendarClock, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/schema";

interface BottomNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenAuth?: () => void;
  isAuthenticated?: boolean;
  userRole?: UserRole;
}

export function BottomNav({ currentPage, onNavigate, onOpenAuth, isAuthenticated, userRole }: BottomNavProps) {
  const baseNavItems = [
    { id: "dashboard", label: "Home", icon: Home },
    { id: "map", label: "Map", icon: Map },
    { id: "rooms", label: "Rooms", icon: DoorOpen },
    { id: "businesses", label: "Shops", icon: Store },
    { id: "events", label: "Events", icon: Calendar },
  ];

  const roleItems = [];
  if (userRole === "admin") roleItems.push({ id: "admin", label: "Admin", icon: Settings });
  if (userRole === "business_owner") roleItems.push({ id: "my-business", label: "My Biz", icon: Briefcase });
  if (userRole === "event_organizer") roleItems.push({ id: "my-events", label: "My Events", icon: CalendarClock });

  if (isAuthenticated) {
    roleItems.push({ id: "profile", label: "Profile", icon: User });
  }

  const navItems = [...baseNavItems, ...roleItems];

  return (
    <nav className="bg-card border-t border-border z-50 flex-shrink-0">
      <div className="flex items-center justify-around h-12 px-1">
        {navItems.map(({ id, icon: Icon, label }) => (
          <Button
            key={id}
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(id)}
            className={cn("flex flex-col items-center gap-0.5 flex-1 h-auto py-1 min-h-[44px] rounded-none", currentPage === id ? "text-primary" : "text-muted-foreground")}
            data-testid={`button-nav-${id}`}
          >
            <Icon className={cn("h-4 w-4", currentPage === id && "fill-primary/20 stroke-primary")} />
            <span className="text-[10px]">{label}</span>
          </Button>
        ))}
        {!isAuthenticated && (
          <Button variant="ghost" size="sm" onClick={onOpenAuth} className="flex flex-col items-center gap-0.5 flex-1 h-auto py-1 min-h-[44px] rounded-none text-muted-foreground" data-testid="button-nav-login">
            <LogIn className="h-4 w-4" />
            <span className="text-[10px]">Sign In</span>
          </Button>
        )}
      </div>
    </nav>
  );
}
