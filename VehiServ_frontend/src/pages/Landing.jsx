import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle, Star, Wrench, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-vehicle.png";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const features = [
  { icon: Clock, title: "Doorstep Pickup", desc: "We pick up your vehicle from your location at your convenience." },
  { icon: Wrench, title: "Expert Mechanics", desc: "Certified technicians with years of experience on all vehicle types." },
  { icon: Shield, title: "Quality Assured", desc: "Genuine parts, transparent pricing, and a satisfaction guarantee." },
];

const stats = [
  { value: "12,000+", label: "Happy Customers" },
  { value: "50+", label: "Service Centres" },
  { value: "4.8★", label: "Average Rating" },
  { value: "24/7", label: "Support" },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="relative overflow-hidden gradient-hero">
        <div className="container mx-auto px-4 py-16 md:py-24 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-light text-primary text-xs font-semibold mb-5">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Trusted by 12,000+ Vehicle Owners
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-5">
              Your Vehicle Deserves{" "}
              <span className="text-primary">Expert Care</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-md">
              Book a service slot in minutes. We pick up your car or bike, service it at a certified centre, and deliver it back — hassle free.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gradient-primary border-0 text-primary-foreground shadow-card hover:opacity-90 gap-2 rounded-xl px-8 py-3 h-12"
                onClick={() => navigate("/signup")}
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border hover:bg-primary-light hover:text-primary hover:border-primary rounded-xl px-8 py-3 h-12"
                onClick={() => navigate("/login")}
              >
                Login to Book
              </Button>
            </div>
            <div className="flex flex-wrap gap-5 mt-8">
              {["Free Pickup & Drop", "Genuine Parts", "Real-time Tracking"].map((t) => (
                <div key={t} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 flex justify-center animate-scale-in">
            <img
              src={heroImg}
              alt="Vehicle service technicians"
              className="rounded-2xl shadow-lift w-full max-w-lg object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-primary">
        <div className="container mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center text-primary-foreground">
              <div className="font-display text-3xl font-bold">{s.value}</div>
              <div className="text-primary-foreground/70 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-foreground mb-3">Why Choose VehiServe?</h2>
          <p className="text-muted-foreground max-w-md mx-auto">We make vehicle maintenance effortless from start to finish.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="gradient-card rounded-2xl p-6 shadow-card border border-border hover:shadow-lift transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground max-w-md mx-auto">4 simple steps to a perfectly serviced vehicle.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 relative">
            {[
              { step: "01", title: "Sign Up & Login", desc: "Create your account or log in." },
              { step: "02", title: "Select Vehicle", desc: "Choose Car or Bike and pick a service." },
              { step: "03", title: "Book a Slot", desc: "Select a nearby service centre and time." },
              { step: "04", title: "Sit Back & Relax", desc: "We pickup, service, and deliver your vehicle." },
            ].map((s, i) => (
              <div key={i} className="relative bg-card rounded-2xl p-6 shadow-soft border border-border text-center">
                <div className="w-12 h-12 rounded-full gradient-primary text-primary-foreground font-display font-bold text-lg flex items-center justify-center mx-auto mb-4 shadow-card">
                  {s.step}
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 text-center">
        <div className="gradient-card rounded-3xl p-10 shadow-card border border-border max-w-2xl mx-auto">
          <Star className="w-10 h-10 text-accent mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-foreground mb-3">Ready to Book Your Service?</h2>
          <p className="text-muted-foreground mb-6">Join thousands of happy vehicle owners. Sign up today and get your first service booked instantly.</p>
          <Button
            size="lg"
            className="gradient-primary border-0 text-primary-foreground shadow-card hover:opacity-90 gap-2 rounded-xl px-8 py-3 h-12"
            onClick={() => navigate("/signup")}
          >
            Book Now <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
