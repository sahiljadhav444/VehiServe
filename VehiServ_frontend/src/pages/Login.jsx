import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Wrench, ArrowRight, Mail, Lock, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { apiErrorMessage } from "@/services/api";

const DEMO_ACCOUNTS = [
  { label: "User",                 email: "user@vehiserve.com",  role: "USER",                 desc: "Book & track services" },
  { label: "Service Center Admin", email: "sc1@vehiserve.com",   role: "SERVICE_CENTER_ADMIN", desc: "Accept/reject bookings" },
  { label: "Platform Admin",       email: "admin@vehiserve.com", role: "ADMIN",                desc: "Full platform control" },
];

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === "ADMIN") navigate("/admin");
      else if (user.role === "SERVICE_CENTER_ADMIN") navigate("/admin/service-center");
      else navigate("/home");
    } catch (err) {
      setError(apiErrorMessage(err, "Login failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (email) => {
    setForm({ email, password: "demo1234" });
    setError("");
    setLoading(true);
    try {
      const user = await login(email, "demo1234");
      if (user.role === "ADMIN") navigate("/admin");
      else if (user.role === "SERVICE_CENTER_ADMIN") navigate("/admin/service-center");
      else navigate("/home");
    } catch (err) {
      setError(apiErrorMessage(err, "Demo login failed. Make sure the backend is seeded."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 gradient-primary flex-col items-center justify-center p-12 text-primary-foreground">
        <div className="max-w-sm text-center">
          <div className="w-20 h-20 rounded-3xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center mx-auto mb-8 animate-float">
            <Wrench className="w-10 h-10" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-4">Welcome Back!</h2>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">
            Book vehicle service, track your appointments, and manage everything in one place.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { label: "Pickup at Doorstep", icon: "🏠" },
              { label: "Expert Mechanics", icon: "🔧" },
              { label: "Genuine Spares", icon: "⚙️" },
              { label: "On-Time Delivery", icon: "✅" },
            ].map((f) => (
              <div key={f.label} className="bg-primary-foreground/10 rounded-xl p-4 text-left">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="text-sm font-medium">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-background overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in">
          <Link to="/" className="flex items-center gap-2 mb-8 group">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <Wrench className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              Vehi<span className="text-primary">Serve</span>
            </span>
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">Sign In</h1>
            <p className="text-muted-foreground">Enter your credentials to access your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-lg px-4 py-3 text-sm animate-fade-in">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10 h-11 rounded-xl border-border focus-visible:ring-primary"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10 pr-10 h-11 rounded-xl border-border focus-visible:ring-primary"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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

            <Button
              type="submit"
              className="w-full h-11 gradient-primary border-0 text-primary-foreground rounded-xl shadow-card hover:opacity-90 gap-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                  Signing In...
                </span>
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </Button>
          </form>

          <div className="mt-5">
            <button
              onClick={() => setShowDemo(!showDemo)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-secondary text-sm font-medium text-foreground hover:bg-primary-light hover:border-primary/30 transition-all"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> Try Demo Accounts
              </span>
              {showDemo ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>

            {showDemo && (
              <div className="mt-2 space-y-2 animate-fade-in">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => handleDemoLogin(acc.email)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-card hover:border-primary hover:bg-primary-light transition-all text-left"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{acc.label}</p>
                      <p className="text-xs text-muted-foreground">{acc.email} · {acc.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </button>
                ))}
                <p className="text-xs text-center text-muted-foreground pt-1">Password for all demo accounts: <span className="font-mono font-semibold">demo1234</span></p>
              </div>
            )}
          </div>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary font-semibold hover:underline">
              Create one
            </Link>
          </div>
          <div className="mt-3 text-center text-sm text-muted-foreground">
            Own a service center?{" "}
            <Link to="/service-center-signup" className="text-primary font-semibold hover:underline">
              Register your center
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
