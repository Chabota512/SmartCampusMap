import { Home, Map, DoorOpen, Store, Calendar, User, Settings, Briefcase, CalendarClock, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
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

  const roleItems: { id: string; label: string; icon: typeof Home }[] = [];
  if (userRole === "admin") roleItems.push({ id: "admin", label: "Admin", icon: Settings });
  if (userRole === "business_owner") roleItems.push({ id: "myBusiness", label: "My Biz", icon: Briefcase });
  if (userRole === "event_organizer") roleItems.push({ id: "myEvents", label: "Events", icon: CalendarClock });
  if (isAuthenticated) roleItems.push({ id: "profile", label: "Profile", icon: User });

  const navItems = [...baseNavItems, ...roleItems];

  return (
    <nav className="bg-card/95 backdrop-blur-md border-t border-border z-50 flex-shrink-0 pb-safe">
      <div className="flex items-stretch h-[58px] px-1">
        {navItems.map(({ id, icon: Icon, label }) => {
          const isActive = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 min-h-[44px] transition-all duration-150 relative",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
              data-testid={`button-nav-${id}`}
            >
              {isActive && (
                <span className="absolute inset-x-1 top-1 bottom-1 rounded-xl bg-primary/10" />
              )}
              <Icon className={cn("h-5 w-5 relative z-10 transition-transform", isActive && "scale-110")} />
              <span className={cn("text-[10px] font-medium relative z-10", isActive ? "text-primary" : "text-muted-foreground/70")}>
                {label}
              </span>
            </button>
          );
        })}
        {!isAuthenticated && (
          <button
            onClick={onOpenAuth}
            className="flex flex-col items-center justify-center gap-1 flex-1 min-h-[44px] text-muted-foreground"
            data-testid="button-nav-login"
          >
            <LogIn className="h-5 w-5" />
            <span className="text-[10px] font-medium text-muted-foreground/70">Sign In</span>
          </button>
        )}
      </div>
    </nav>
  );
}
