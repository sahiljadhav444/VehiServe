import { useNavigate } from "react-router-dom";
import { Car, Bike, ArrowRight, Wrench, Clock, Star, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";

const services = [
  { icon: "🔧", name: "General Service", desc: "Complete check-up & oil change" },
  { icon: "🛞", name: "Tyre & Wheel", desc: "Rotation, balancing, alignment" },
  { icon: "🧯", name: "Brake Service", desc: "Pad replacement & calibration" },
  { icon: "❄️", name: "AC Service", desc: "Gas refill, filter cleaning" },
  { icon: "🔋", name: "Battery Check", desc: "Test & replacement if needed" },
  { icon: "💧", name: "Coolant Flush", desc: "Radiator cleaning & refill" },
];

const recentBookings = [
  { vehicle: "Honda City", service: "General Service", date: "10 Mar 2025", status: "Completed", rating: 5 },
  { vehicle: "Royal Enfield", service: "Tyre Replacement", date: "24 Feb 2025", status: "Completed", rating: 4 },
];

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1">
        <section className="gradient-hero border-b border-border">
          <div className="container mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <p className="text-primary font-semibold text-sm mb-1">Good morning 👋</p>
                <h1 className="font-display text-3xl font-bold text-foreground">Welcome back, {user?.name?.split(" ")[0] || "User"}!</h1>
                <p className="text-muted-foreground mt-1">What would you like to do today?</p>
              </div>
              <Button
                className="gradient-primary border-0 text-primary-foreground shadow-card gap-2 hover:opacity-90"
                onClick={() => navigate("/book-slot")}
              >
                <Wrench className="w-4 h-4" />
                Book a Service
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">Select Your Vehicle</h2>
          <p className="text-muted-foreground mb-6">Choose the type of vehicle you want to get serviced.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl">
            {[
              { type: "car", label: "Car", Icon: Car, desc: "Hatchback, Sedan, SUV, MUV", emoji: "🚗", badge: "Most Popular" },
              { type: "bike", label: "Bike / Motorcycle", Icon: Bike, desc: "Scooter, Sports Bike, Cruiser", emoji: "🏍️", badge: null },
            ].map(({ type, label, Icon, desc, emoji, badge }) => (
              <button
                key={type}
                onClick={() => navigate(`/book-slot?vehicle=${type}`)}
                className="group relative bg-card rounded-2xl p-6 shadow-soft border-2 border-border hover:border-primary hover:shadow-card transition-all text-left"
              >
                {badge && (
                  <span className="absolute top-3 right-3 text-xs bg-accent-light text-accent font-semibold px-2 py-0.5 rounded-full">
                    {badge}
                  </span>
                )}
                <div className="text-4xl mb-4">{emoji}</div>
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-bold text-foreground text-lg">{label}</h3>
                </div>
                <p className="text-muted-foreground text-sm mb-4">{desc}</p>
                <div className="flex items-center gap-1 text-primary text-sm font-semibold group-hover:gap-2 transition-all">
                  Book Now <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-secondary/40 py-10">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-foreground">Popular Services</h2>
              <button
                className="flex items-center gap-1 text-primary text-sm font-semibold hover:underline"
                onClick={() => navigate("/book-slot")}
              >
                View All <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {services.map((s) => (
                <button
                  key={s.name}
                  onClick={() => navigate("/book-slot")}
                  className="bg-card rounded-xl p-4 shadow-soft border border-border hover:border-primary hover:shadow-card transition-all text-center group"
                >
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{s.name}</div>
                  <div className="text-muted-foreground text-xs mt-0.5 hidden sm:block">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-foreground">Recent Bookings</h2>
            <button className="flex items-center gap-1 text-primary text-sm font-semibold hover:underline">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 max-w-2xl">
            {recentBookings.map((b, i) => (
              <div key={i} className="bg-card rounded-xl p-5 shadow-soft border border-border flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-light flex items-center justify-center">
                    <Wrench className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{b.vehicle}</div>
                    <div className="text-muted-foreground text-sm">{b.service} · {b.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm font-medium text-primary">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    {b.status}
                  </div>
                  <div className="flex items-center gap-0.5 text-accent text-xs mt-0.5">
                    {Array.from({ length: b.rating }).map((_, j) => (
                      <Star key={j} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            {[
              { icon: Wrench, label: "Total Services", value: "7", colorClass: "text-primary" },
              { icon: Clock, label: "Hours Saved", value: "14 hrs", colorClass: "text-accent" },
              { icon: Star, label: "Avg. Rating", value: "4.8 ★", colorClass: "text-accent" },
            ].map((stat) => (
              <div key={stat.label} className="gradient-card rounded-xl p-5 shadow-soft border border-border">
                <stat.icon className={`w-6 h-6 ${stat.colorClass} mb-2`} />
                <div className="font-display text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-muted-foreground text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
