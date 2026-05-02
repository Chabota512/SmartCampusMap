import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Search, Store, Calendar, Navigation, Star, Zap } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <section className="relative px-4 pt-12 pb-8 text-center bg-gradient-to-br from-primary/10 via-background to-secondary/5">
        <div className="relative z-10">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-xl bg-primary flex items-center justify-center">
              <MapPin className="h-9 w-9 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-serif font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Smart CampusMap
          </h1>
          <p className="text-lg font-semibold text-foreground mb-2">Copperbelt University</p>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Your campus navigator. Find rooms, discover businesses, and connect with events - all in one place.
          </p>
          <Button size="default" onClick={onGetStarted} className="rounded-full px-6" data-testid="button-get-started">
            Get Started
            <Navigation className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      <section className="px-4 py-6">
        <h2 className="text-xl font-serif font-bold text-center mb-4">Everything You Need</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
          {[
            { icon: MapPin, title: "Campus Navigation", desc: "Find any building, classroom, or office with turn-by-turn directions", color: "bg-primary/10 text-primary" },
            { icon: Search, title: "Find Study Spaces", desc: "Discover available rooms with live status and community ratings", color: "bg-secondary/10 text-secondary" },
            { icon: Store, title: "Campus Businesses", desc: "Explore cafes, shops, and services near you on campus", color: "bg-chart-3/10 text-chart-3" },
            { icon: Calendar, title: "Campus Events", desc: "Stay updated with workshops, festivals, and campus activities", color: "bg-chart-4/10 text-chart-4" },
            { icon: Star, title: "Rate & Review", desc: "Share your experience and help others find the best spaces", color: "bg-primary/10 text-primary" },
            { icon: Zap, title: "Real-time Updates", desc: "Get instant notifications about room availability and events", color: "bg-secondary/10 text-secondary" },
          ].map(({ icon: Icon, title, desc, color }) => (
            <Card key={title} className="p-3 shadow-sm hover-elevate active-elevate-2">
              <div className={`h-10 w-10 rounded-full ${color} flex items-center justify-center mb-2`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-4 py-6 text-center bg-muted/30">
        <h2 className="text-xl font-serif font-bold mb-2">Ready to Navigate Smarter?</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">Join thousands of CBU students already using Smart CampusMap</p>
        <Button size="default" onClick={onGetStarted} className="rounded-full px-6" data-testid="button-cta-start">Start Exploring</Button>
      </section>
    </div>
  );
}
