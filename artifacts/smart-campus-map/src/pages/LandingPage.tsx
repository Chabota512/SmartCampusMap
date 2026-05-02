import { Button } from "@/components/ui/button";
import { MapPin, DoorOpen, Store, Calendar, ArrowRight, Sparkles } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-[hsl(158_64%_25%)] px-5 pt-14 pb-10 text-primary-foreground">
        <div className="absolute top-0 right-0 w-56 h-56 rounded-full bg-white/5 -translate-y-20 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-white/5 translate-y-16 -translate-x-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <div className="h-10 w-10 rounded-2xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <span className="text-white/80 text-sm font-medium">CBU Navigator</span>
          </div>
          <p className="text-white/70 text-sm mb-1">{greeting} 👋</p>
          <h1 className="text-3xl font-bold text-white leading-tight mb-3">
            Find your way<br />around campus
          </h1>
          <p className="text-white/75 text-sm leading-relaxed mb-6 max-w-xs">
            Rooms, businesses, events — everything you need as a CBU student, right here.
          </p>
          <Button
            onClick={onGetStarted}
            className="bg-white text-primary font-semibold hover:bg-white/90 rounded-xl px-6 h-11 gap-2 shadow-lg"
            data-testid="button-get-started"
          >
            <Sparkles className="h-4 w-4" />
            Get Started
          </Button>
        </div>
      </div>

      <div className="px-5 py-6 flex-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">What you can do</p>
        <div className="space-y-3">
          {[
            {
              icon: DoorOpen,
              color: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600",
              dot: "bg-emerald-500",
              title: "Find free study rooms",
              desc: "See live availability and community ratings for every room on campus.",
            },
            {
              icon: Store,
              color: "bg-amber-50 dark:bg-amber-900/20 text-amber-600",
              dot: "bg-amber-500",
              title: "Discover campus businesses",
              desc: "Browse cafes, shops, and services. Contact them directly via WhatsApp.",
            },
            {
              icon: Calendar,
              color: "bg-violet-50 dark:bg-violet-900/20 text-violet-600",
              dot: "bg-violet-500",
              title: "Stay up on events",
              desc: "Find workshops, competitions, and social events happening this week.",
            },
            {
              icon: MapPin,
              color: "bg-sky-50 dark:bg-sky-900/20 text-sky-600",
              dot: "bg-sky-500",
              title: "Navigate with directions",
              desc: "Get turn-by-turn walking directions to any spot on campus.",
            },
          ].map(({ icon: Icon, color, dot, title, desc }) => (
            <div key={title} className="flex items-start gap-4 p-3.5 rounded-2xl bg-card border border-border/60">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <div className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                  <h3 className="text-sm font-semibold">{title}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 pb-8">
        <button
          onClick={onGetStarted}
          className="w-full h-12 bg-primary text-primary-foreground font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
          data-testid="button-cta-start"
        >
          Start exploring campus
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="text-center text-xs text-muted-foreground mt-3">Free to use · No ads · Made for CBU students</p>
      </div>
    </div>
  );
}
