import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Wrench, User, LogOut, Bell, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/hooks/use-notifications";

const Navbar = ({ isLoggedIn = false, userName = "User", userRole = "USER" }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authUser, logout } = useAuth();
  const { notifications, unseenCount, markAllSeen } = useNotifications();

  const loggedIn = isLoggedIn || !!authUser;
  const currentRole = authUser?.role || userRole;
  const currentName = authUser?.name || userName;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const guestNavLinks = [
    { label: "Home",        href: "/" },
    { label: "About",       href: "/about" },
    { label: "Contact",     href: "/contact" },
  ];

  const userNavLinks = [
    { label: "Home",        href: "/home" },
    { label: "Book Service",href: "/book-slot" },
    { label: "My Bookings", href: "/my-bookings" },
    { label: "About",       href: "/about" },
    { label: "Contact",     href: "/contact" },
  ];

  const adminNavLinks = [
    { label: "Overview",         href: "/admin" },
    { label: "All Bookings",     href: "/admin?tab=bookings" },
    { label: "Users",            href: "/admin?tab=users" },
    { label: "Service Centres",  href: "/admin?tab=centres" },
    { label: "SC Approvals",     href: "/admin?tab=sc-approvals" },
  ];

  const scAdminNavLinks = [
    { label: "Dashboard",        href: "/admin/service-center" },
    { label: "Pending",          href: "/admin/service-center?filter=pending" },
    { label: "Active",           href: "/admin/service-center?filter=active" },
    { label: "Completed",        href: "/admin/service-center?filter=done" },
  ];

  const navLinks = !loggedIn
    ? guestNavLinks
    : currentRole === "ADMIN"
    ? adminNavLinks
    : currentRole === "SERVICE_CENTER_ADMIN"
    ? scAdminNavLinks
    : userNavLinks;

  const roleLabel =
    currentRole === "ADMIN" ? "Admin" :
    currentRole === "SERVICE_CENTER_ADMIN" ? "SC Admin" :
    null;

  const logoHref = !loggedIn
    ? "/"
    : currentRole === "ADMIN"
    ? "/admin"
    : currentRole === "SERVICE_CENTER_ADMIN"
    ? "/admin/service-center"
    : "/home";

  const isActive = (href) => {
    const [path, query] = href.split("?");
    if (query) {
      return location.pathname === path && location.search === `?${query}`;
    }
    return location.pathname === path && !location.search;
  };

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-soft">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to={logoHref} className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
            <Wrench className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">
            Veh<span className="text-primary">iServe</span>
          </span>
          {loggedIn && currentRole !== "USER" && (
            <span className="hidden sm:flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-light text-primary">
              <ShieldCheck className="w-3 h-3" /> {roleLabel}
            </span>
          )}
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-primary-light text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {loggedIn ? (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className="relative w-9 h-9 rounded-full bg-secondary flex items-center justify-center hover:bg-primary-light transition-colors"
                    onClick={markAllSeen}
                  >
                    <Bell className="w-4 h-4 text-muted-foreground" />
                    {unseenCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {unseenCount > 9 ? "9+" : unseenCount}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="end">
                  <div className="p-3 border-b border-border">
                    <h4 className="font-semibold text-sm text-foreground">Notifications</h4>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-sm text-muted-foreground p-4 text-center">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div key={n.id} className="px-3 py-2.5 border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                          <p className="text-sm text-foreground">{n.message}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {n.time ? new Date(n.time).toLocaleDateString() : ""}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-light">
                <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center">
                  {currentRole !== "USER" ? <ShieldCheck className="w-4 h-4 text-primary-foreground" /> : <User className="w-4 h-4 text-primary-foreground" />}
                </div>
                <span className="text-sm font-semibold text-primary">{currentName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Button variant="outline" className="rounded-xl px-6 py-2 h-10" onClick={() => navigate("/login")}>
                Login
              </Button>
              <Button className="gradient-primary border-0 text-primary-foreground rounded-xl px-6 py-2 h-10" onClick={() => navigate("/signup")}>
                Sign Up
              </Button>
            </>
          )}
        </div>

        <button
          className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-secondary"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 space-y-1 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-primary-light text-primary"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 rounded-lg text-sm text-destructive hover:bg-destructive/10"
            >
              Logout
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { navigate("/login"); setMenuOpen(false); }}>
                Login
              </Button>
              <Button size="sm" className="flex-1 gradient-primary border-0 text-primary-foreground" onClick={() => { navigate("/signup"); setMenuOpen(false); }}>
                Sign Up
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
