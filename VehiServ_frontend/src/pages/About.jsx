import { useNavigate } from "react-router-dom";
import { Wrench, Shield, Clock, MapPin, Users, Star, ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";

const stats = [
  { value: "10,000+", label: "Happy Customers" },
  { value: "200+",    label: "Service Centres" },
  { value: "4.8★",    label: "Average Rating" },
  { value: "50+",     label: "Cities Covered" },
];

const values = [
  { Icon: Shield,  title: "Trust & Safety",    desc: "All our service partners are verified and trained professionals." },
  { Icon: Clock,   title: "On-Time Pickup",    desc: "We guarantee pickup within 30 minutes of your scheduled time." },
  { Icon: Zap,     title: "Quick Service",     desc: "Emergency Quick Service available for same-day urgent repairs." },
  { Icon: MapPin,  title: "Doorstep Service",  desc: "We pick up and drop back your vehicle at your location." },
];

const team = [
  { name: "Sahil Jadhav",  role: "Founder & CEO",        initials: "SJ" },
  { name: "Om Kale",   role: "Head of Operations",   initials: "OK" },
  { name: "Yuvraj Khairmode",   role: "Tech Lead",            initials: "YK" },
  { name: "Paras Mhaparle",    role: "Customer Experience",  initials: "PM" },
];

const About = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn={!!user} userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1">
        <section className="bg-card border-b border-border py-16">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8 mx-auto"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lift">
              <Wrench className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-4xl font-bold text-foreground mb-4">
              About Veh<span className="text-primary">iServe</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              VehiServe is India's most convenient vehicle service platform. We connect vehicle owners with trusted service centres and provide doorstep pickup & delivery.
            </p>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-card rounded-2xl border border-border p-5 text-center shadow-soft">
                  <div className="font-display text-2xl font-bold text-primary mb-1">{s.value}</div>
                  <div className="text-muted-foreground text-sm">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-card border-y border-border">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-foreground mb-8 text-center">What We Stand For</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {values.map(({ Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 bg-background rounded-2xl border border-border p-5 shadow-soft">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-foreground mb-1">{title}</h3>
                    <p className="text-muted-foreground text-sm">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-foreground mb-8 text-center">How VehiServe Works</h2>
            <div className="space-y-4">
              {[
                { num: "01", title: "Book Your Slot",      desc: "Choose your vehicle type, service, date & pickup address in under 2 minutes." },
                { num: "02", title: "We Pick Up",          desc: "A trained mechanic comes to your doorstep and takes your vehicle to the service centre." },
                { num: "03", title: "Service in Progress", desc: "Your vehicle is serviced by certified technicians. You get live status updates." },
                { num: "04", title: "Delivered Back",      desc: "Once done, your vehicle is delivered back to your address — clean and serviced." },
              ].map((step) => (
                <div key={step.num} className="flex items-start gap-4 bg-card rounded-2xl border border-border p-5 shadow-soft">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0 font-display font-bold text-primary-foreground text-sm">
                    {step.num}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-foreground mb-1">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-card border-t border-border">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-foreground mb-8 text-center">Meet the Team</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {team.map((member) => (
                <div key={member.name} className="bg-background rounded-2xl border border-border p-5 text-center shadow-soft">
                  <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center mx-auto mb-3 font-display font-bold text-primary-foreground text-lg">
                    {member.initials}
                  </div>
                  <div className="font-semibold text-foreground text-sm">{member.name}</div>
                  <div className="text-muted-foreground text-xs mt-0.5">{member.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="container mx-auto px-4 max-w-xl text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500 mb-3">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400" />)}
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-3">Ready to get started?</h2>
            <p className="text-muted-foreground text-sm mb-6">Join thousands of happy vehicle owners who trust VehiServe for all their servicing needs.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                className="gradient-primary border-0 text-primary-foreground h-11 rounded-xl shadow-card hover:opacity-90 gap-2"
                onClick={() => navigate("/book-slot")}
              >
                <Wrench className="w-4 h-4" /> Book a Service
              </Button>
              <Button variant="outline" className="h-11 rounded-xl gap-2" onClick={() => navigate("/home")}>
                <Users className="w-4 h-4" /> Go to Dashboard
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
