import { ArrowLeft, Bell, MapPin } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface AppBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  isMain?: boolean;
  badge?: number;
  onNotifications?: () => void;
  className?: string;
}

export function AppBar({ title, subtitle, onBack, isMain, badge, onNotifications, className }: AppBarProps) {
  return (
    <header className={cn("flex items-center h-[52px] px-2 bg-background border-b border-border z-40 flex-shrink-0", className)}>
      <div className="w-10 flex items-center justify-center flex-shrink-0">
        {onBack ? (
          <button
            onClick={onBack}
            className="h-9 w-9 flex items-center justify-center rounded-xl hover:bg-muted active:bg-muted/80 transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : isMain ? (
          <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center">
            <MapPin className="h-4 w-4 text-primary-foreground" />
          </div>
        ) : (
          <div className="h-8 w-8" />
        )}
      </div>

      <div className="flex-1 px-2 min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-[15px] font-bold truncate leading-tight">{title}</h1>
          {badge != null && badge > 0 && (
            <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center flex-shrink-0">
              {badge > 99 ? "99+" : badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[11px] text-muted-foreground leading-none mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-0.5 flex-shrink-0">
        {onNotifications && (
          <button
            onClick={onNotifications}
            className="h-9 w-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
          </button>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
