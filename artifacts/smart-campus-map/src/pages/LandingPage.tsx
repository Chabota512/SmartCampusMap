import { MapPin, DoorOpen, Store, Calendar, Navigation, ChevronRight, GraduationCap } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
}

const features = [
  {
    icon: DoorOpen,
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    title: "Study Rooms",
    desc: "Live availability & ratings",
  },
  {
    icon: Store,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    title: "Campus Shops",
    desc: "Cafes, services & more",
  },
  {
    icon: Calendar,
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.12)",
    title: "Events",
    desc: "Workshops & competitions",
  },
  {
    icon: Navigation,
    color: "#0ea5e9",
    bg: "rgba(14,165,233,0.12)",
    title: "Directions",
    desc: "Walk anywhere on campus",
  },
];

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-background">
      {/* Hero */}
      <div
        className="relative flex flex-col justify-end overflow-hidden px-6 pt-16 pb-10"
        style={{
          background:
            "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)",
          minHeight: "52%",
        }}
      >
        {/* Decorative circles */}
        <div
          className="absolute rounded-full"
          style={{
            width: 300,
            height: 300,
            top: -80,
            right: -80,
            background: "rgba(255,255,255,0.05)",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 200,
            height: 200,
            bottom: -60,
            left: -50,
            background: "rgba(255,255,255,0.04)",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 120,
            height: 120,
            top: 60,
            left: 40,
            background: "rgba(255,255,255,0.04)",
          }}
        />

        {/* Logo badge */}
        <div className="relative z-10 mb-6">
          <div
            className="inline-flex items-center gap-2.5 rounded-2xl px-3 py-2"
            style={{ background: "rgba(255,255,255,0.12)" }}
          >
            <div
              className="h-7 w-7 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.2)" }}
            >
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-white/90 text-sm font-semibold tracking-wide">
              CBU Navigator
            </span>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white/60 text-sm mb-1">{greeting} 👋</p>
          <h1 className="text-4xl font-extrabold text-white leading-[1.15] mb-3">
            Your campus,<br />
            <span style={{ color: "hsl(48 89% 65%)" }}>simplified.</span>
          </h1>
          <p className="text-white/65 text-sm leading-relaxed max-w-[280px]">
            Everything a CBU student needs — rooms, shops, events, and directions — in one place.
          </p>
        </div>
      </div>

      {/* Feature grid */}
      <div className="px-5 pt-6 pb-2">
        <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
          What's inside
        </p>
        <div className="grid grid-cols-2 gap-3">
          {features.map(({ icon: Icon, color, bg, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl p-4 border border-border/60 bg-card flex flex-col gap-3"
            >
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center"
                style={{ background: bg }}
              >
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 pt-5 pb-8 mt-auto">
        <button
          onClick={onGetStarted}
          data-testid="button-cta-start"
          className="w-full h-13 rounded-2xl font-bold text-base flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
          style={{
            background: "linear-gradient(135deg, hsl(158 64% 35%) 0%, hsl(158 64% 28%) 100%)",
            color: "white",
            height: "52px",
            boxShadow: "0 8px 24px rgba(16,120,80,0.3)",
          }}
        >
          Start exploring
          <ChevronRight className="h-5 w-5" />
        </button>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Free · No ads · Built for CBU students
        </p>
      </div>
    </div>
  );
}
