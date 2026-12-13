import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2, XCircle, Truck, Clock, Wrench,
  Car, Bike, MapPin, Phone, Calendar, Zap, Ban,
  Loader2, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/context/AuthContext";

const statusColors = {
  Pending:      "text-amber-600 bg-amber-50 border-amber-200",
  Accepted:     "text-blue-600 bg-blue-50 border-blue-200",
  "On the Way": "text-primary bg-primary-light border-primary/20",
  Completed:    "text-emerald-600 bg-emerald-50 border-emerald-200",
  Cancelled:    "text-red-600 bg-red-50 border-red-200",
  Rejected:     "text-rose-600 bg-rose-50 border-rose-200",
};

const NEXT_STATUS = { Pending: "Accepted", Accepted: "On the Way", "On the Way": "Completed" };
const NEXT_LABEL = { Pending: "Accept", Accepted: "Mark On the Way", "On the Way": "Mark Completed" };

const RejectModal = ({ onConfirm, onClose }) => {
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-sm p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-foreground text-lg">Reject Booking</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl leading-none">✕</button>
        </div>
        <p className="text-muted-foreground text-sm mb-3">Provide a reason for rejection (optional):</p>
        <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Centre is fully booked on this date..." className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none mb-4" />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>Cancel</Button>
          <Button className="flex-1 rounded-xl bg-rose-500 hover:bg-rose-600 border-0 text-white" onClick={() => onConfirm(reason || "Booking rejected by service centre.")}>Reject Booking</Button>
        </div>
      </div>
    </div>
  );
};

const BookingCard = ({ booking, onStatusChange, onReject, updatingId }) => {
  const VehicleIcon = booking.vehicleType === "car" ? Car : Bike;
  const isUpdating = updatingId === booking.id;
  const nextStatus = NEXT_STATUS[booking.status];
  const nextLabel = NEXT_LABEL[booking.status];
  const isTerminal = ["Completed", "Cancelled", "Rejected"].includes(booking.status);

  return (
    <div className={`bg-card rounded-2xl border shadow-soft p-5 transition-all hover:shadow-card ${isTerminal ? "opacity-75" : "border-border"}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
            <VehicleIcon className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-bold text-foreground text-base capitalize">{booking.vehicleType} – {booking.vehicleNumber}</h3>
              {booking.isQuickService && <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600"><Zap className="w-3 h-3" /> Quick</span>}
              {booking.paymentStatus === "Paid" ? (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">Paid</span>
              ) : (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground">Unpaid</span>
              )}
            </div>
            <p className="text-muted-foreground text-xs">ID: {booking.id} · {new Date(booking.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full border flex items-center gap-1.5 shrink-0 ${statusColors[booking.status]}`}>
          {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}{booking.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
        {[
          { Icon: Wrench, label: "Service", value: booking.serviceName },
          { Icon: MapPin, label: "Pickup", value: booking.pickupAddress },
          { Icon: Calendar, label: "Date", value: `${booking.selectedDate}${booking.selectedTime ? ` at ${booking.selectedTime}` : ""}` },
          { Icon: Phone, label: "User Contact", value: booking.customerPhone || booking.customerEmail || booking.customerName },
        ].filter((d) => d.value).map((d) => (
          <div key={d.label} className="flex items-start gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary-light flex items-center justify-center shrink-0 mt-0.5">
              <d.Icon className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">{d.label}</div>
              <div className="text-sm font-medium text-foreground line-clamp-1">{d.value}</div>
            </div>
          </div>
        ))}
      </div>

      {!isTerminal && (
        <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
          {nextStatus && nextLabel && (
            <Button size="sm" className="gradient-primary border-0 text-primary-foreground rounded-lg gap-1.5 hover:opacity-90" disabled={isUpdating} onClick={() => onStatusChange(booking.id, nextStatus)}>
              {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}{nextLabel}
            </Button>
          )}
          {booking.status === "Pending" && (
            <Button size="sm" variant="outline" className="rounded-lg gap-1.5 border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-600" disabled={isUpdating} onClick={() => onReject(booking)}>
              <Ban className="w-3.5 h-3.5" /> Reject
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

const ServiceCenterAdmin = () => {
  const { user } = useAuth();
  const { bookings, updateStatus, error } = useBookings("centre");
  const [searchParams, setSearchParams] = useSearchParams();

  const filterFromUrl = searchParams.get("filter") || "pending";
  const [filterTab, setFilterTab] = useState(filterFromUrl);
  const [updatingId, setUpdatingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  useEffect(() => {
    const f = searchParams.get("filter") || "pending";
    setFilterTab(f);
  }, [searchParams]);

  const switchFilter = (f) => {
    setFilterTab(f);
    if (f === "pending") setSearchParams({});
    else setSearchParams({ filter: f });
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    await updateStatus(id, status);
    setUpdatingId(null);
  };

  const handleReject = async (reason) => {
    if (!rejectTarget) return;
    setUpdatingId(rejectTarget.id);
    await updateStatus(rejectTarget.id, "Rejected", { rejectedReason: reason });
    setUpdatingId(null);
    setRejectTarget(null);
  };

  const myCentreId = user?.centreId;
  const centreBookings = bookings;

  const filtered = centreBookings.filter((b) => {
    if (filterTab === "pending") return b.status === "Pending";
    if (filterTab === "active") return b.status === "Accepted" || b.status === "On the Way";
    if (filterTab === "done") return b.status === "Completed" || b.status === "Cancelled" || b.status === "Rejected";
    return true;
  });

  const pendingCount = centreBookings.filter((b) => b.status === "Pending").length;
  const activeCount = centreBookings.filter((b) => b.status === "Accepted" || b.status === "On the Way").length;
  const doneCount = centreBookings.filter((b) => ["Completed","Cancelled","Rejected"].includes(b.status)).length;

  const tabs = [
    { key: "pending", label: "Pending", count: pendingCount },
    { key: "active", label: "Active", count: activeCount },
    { key: "done", label: "Done", count: doneCount },
    { key: "all", label: "All", count: centreBookings.length },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "SC Admin"} userRole="SERVICE_CENTER_ADMIN" />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <Wrench className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="font-display text-2xl font-bold text-foreground">Service Center Dashboard</h1>
            </div>
            {myCentreId != null && (
              <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-primary" /> Showing bookings assigned to your centre only
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm mb-5">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
          {[
            { label: "Pending", value: pendingCount, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Active", value: activeCount, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Completed", value: doneCount, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Total", value: centreBookings.length, color: "text-primary", bg: "bg-primary-light" },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl border border-border p-4 ${s.bg}`}>
              <p className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex rounded-xl border border-border overflow-hidden mb-6">
          {tabs.map(({ key, label, count }) => (
            <button key={key} onClick={() => switchFilter(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-all ${filterTab === key ? "gradient-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"}`}>
              {label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${filterTab === key ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{count}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border shadow-soft p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-primary" />
            </div>
            <h2 className="font-display font-bold text-foreground text-lg mb-1">No bookings here</h2>
            <p className="text-muted-foreground text-sm">No bookings match this filter right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onStatusChange={handleStatusChange} onReject={setRejectTarget} updatingId={updatingId} />
            ))}
          </div>
        )}
      </main>

      {rejectTarget && <RejectModal onConfirm={handleReject} onClose={() => setRejectTarget(null)} />}
      <Footer />
    </div>
  );
};

export default ServiceCenterAdmin;
