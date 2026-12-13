import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, Wrench, ArrowRight, Mail, Lock, User,
  Phone, MapPin, Building2, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerServiceCenter } from "@/services/authApi";
import { apiErrorMessage } from "@/services/api";

const ServiceCenterSignup = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    centreName: "",
    ownerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    password: "",
    confirm: "",
  });

  const set = (key, val) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const { centreName, ownerName, email, phone, address, city, password, confirm } = form;
    if (!centreName || !ownerName || !email || !phone || !address || !city || !password || !confirm) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await registerServiceCenter({
        name: centreName, ownerName, email, phone, address, city, password,
      });
      setSubmitted(true);
    } catch (err) {
      setError(apiErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md text-center animate-scale-in">
          <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-5 shadow-lift">
            <CheckCircle2 className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">Registration Submitted!</h1>
          <p className="text-muted-foreground text-sm mb-5">
            Your service center registration is under review. An admin will approve your account shortly.
            Once approved, you can log in with your email and password.
          </p>
          <div className="bg-primary-light rounded-xl p-4 mb-6 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Centre</span>
              <span className="font-semibold text-foreground">{form.centreName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="font-semibold text-foreground">{form.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-semibold text-amber-600">Pending Admin Approval</span>
            </div>
          </div>
          <Button
            className="w-full gradient-primary border-0 text-primary-foreground rounded-xl hover:opacity-90"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 gradient-primary flex-col items-center justify-center p-12 text-primary-foreground">
        <div className="max-w-sm text-center">
          <div className="w-20 h-20 rounded-3xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center mx-auto mb-8 animate-float">
            <Building2 className="w-10 h-10" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-4">Join as a Service Center</h2>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">
            Register your service center on VehiServe and start receiving service requests from customers near you.
          </p>
          <div className="mt-10 space-y-3">
            {[
              { icon: "🚀", text: "Get new customers instantly" },
              { icon: "📋", text: "Manage bookings from one dashboard" },
              { icon: "✅", text: "Admin verified & trusted platform" },
              { icon: "💰", text: "Grow your service revenue" },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 bg-primary-foreground/10 rounded-xl p-3 text-left">
                <span className="text-2xl">{f.icon}</span>
                <span className="text-sm font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-background overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in py-6">
          <Link to="/" className="flex items-center gap-2 mb-6 group">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <Wrench className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              Vehi<span className="text-primary">Serve</span>
            </span>
          </Link>

          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-foreground mb-1">Service Center Registration</h1>
            <p className="text-muted-foreground text-sm">Fill in your details. Admin approval required before login.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-lg px-4 py-3 text-sm animate-fade-in">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-sm font-medium">Service Center Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="e.g. AutoCare Pro – Andheri"
                  className="pl-10 h-11 rounded-xl"
                  value={form.centreName}
                  onChange={(e) => set("centreName", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Owner / Manager Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Full name"
                  className="pl-10 h-11 rounded-xl"
                  value={form.ownerName}
                  onChange={(e) => set("ownerName", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10 h-11 rounded-xl"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="pl-10 h-11 rounded-xl"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">City</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="e.g. Mumbai"
                  className="pl-10 h-11 rounded-xl"
                  value={form.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Full Address</Label>
              <textarea
                rows={2}
                placeholder="Shop number, street, landmark..."
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  className="pl-10 pr-10 h-11 rounded-xl"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Re-enter password"
                  className="pl-10 h-11 rounded-xl"
                  value={form.confirm}
                  onChange={(e) => set("confirm", e.target.value)}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 gradient-primary border-0 text-primary-foreground rounded-xl shadow-card hover:opacity-90 gap-2 mt-1"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : (
                <>Submit Registration <ArrowRight className="w-4 h-4" /></>
              )}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCenterSignup;
