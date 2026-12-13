import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Car, Bike, Wrench, MapPin, Calendar, Phone,
  Navigation, Package, CheckCircle2,
  Truck, ArrowLeft, Zap, Star, CreditCard, History, ListChecks,
  IndianRupee, XCircle, Ban, Trash2, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useBookings } from "@/hooks/use-bookings";
import RatingReviewModal from "@/components/RatingReviewModal";
import PaymentModal from "@/components/PaymentModal";
import { useAuth } from "@/context/AuthContext";

const statusConfig = {
  Pending:      { label: "Pending",    color: "text-amber-600",   bg: "bg-amber-50 border-amber-200",       Icon: Clock },
  Accepted:     { label: "Accepted",   color: "text-blue-600",    bg: "bg-blue-50 border-blue-200",         Icon: CheckCircle2 },
  "On the Way": { label: "On the Way", color: "text-primary",     bg: "bg-primary-light border-primary/20", Icon: Truck },
  Completed:    { label: "Completed",  color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200",   Icon: CheckCircle2 },
  Cancelled:    { label: "Cancelled",  color: "text-red-600",     bg: "bg-red-50 border-red-200",           Icon: XCircle },
  Rejected:     { label: "Rejected",   color: "text-rose-600",    bg: "bg-rose-50 border-rose-200",         Icon: Ban },
};
const trackableStatuses = ["Pending", "Accepted", "On the Way", "Completed"];

const TrackModal = ({ booking, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
    <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-md p-6 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-foreground text-lg">Track Service</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl leading-none">✕</button>
      </div>
      <div className="rounded-xl overflow-hidden border border-border mb-4 bg-secondary h-52 flex flex-col items-center justify-center gap-3">
        <Navigation className="w-10 h-10 text-primary animate-pulse" />
        <p className="text-sm font-semibold text-foreground">Live Tracking</p>
        <p className="text-xs text-muted-foreground text-center px-4">
          {booking.status === "On the Way"
            ? "Our technician is on the way to your location."
            : booking.status === "Accepted"
            ? "Your booking is accepted. Technician will be assigned shortly."
            : booking.status === "Pending"
            ? "Waiting for service centre to accept your booking."
            : "Service completed! Your vehicle has been delivered."}
        </p>
      </div>
      <div className="space-y-2 mb-4">
        {trackableStatuses.map((s, i) => {
          const currentIdx = trackableStatuses.indexOf(booking.status);
          const done = currentIdx >= i;
          const active = booking.status === s;
          const Cfg = statusConfig[s];
          return (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all
                ${done ? "gradient-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${active ? Cfg.color : done ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
              {active && <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full border ${Cfg.bg} ${Cfg.color}`}>Current</span>}
            </div>
          );
        })}
      </div>
      <Button className="w-full gradient-primary border-0 text-primary-foreground rounded-xl" onClick={onClose}>Close</Button>
    </div>
  </div>
);

const CancelModal = ({ onConfirm, onClose, canCancel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
    <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-sm p-6 animate-scale-in text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
        <XCircle className="w-7 h-7 text-red-500" />
      </div>
      <h3 className="font-display font-bold text-foreground text-lg mb-2">Cancel Booking?</h3>
      {canCancel ? (
        <p className="text-muted-foreground text-sm mb-5">This booking can still be cancelled (within 5 minutes).</p>
      ) : (
        <p className="text-muted-foreground text-sm mb-5">Sorry, the 5-minute cancellation window has passed.</p>
      )}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>Go Back</Button>
        {canCancel && (
          <Button className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 border-0 text-white" onClick={onConfirm}>
            Yes, Cancel
          </Button>
        )}
      </div>
    </div>
  </div>
);

const MyBookings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookings, cancel, remove, updatePayment, updateRating, loading, error } = useBookings("me");
  const [activeTab, setActiveTab] = useState("all");
  const [trackingBooking, setTrackingBooking] = useState(null);
  const [ratingBooking, setRatingBooking] = useState(null);
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [cancelBooking, setCancelBooking] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const isCancellable = (booking) => {
    if (booking.status !== "Pending") return false;
    const created = new Date(booking.createdAt).getTime();
    return Date.now() - created <= 5 * 60 * 1000;
  };

  const handleCancelConfirm = async () => {
    if (!cancelBooking) return;
    await cancel(cancelBooking.id);
    setCancelBooking(null);
  };

  const displayed = activeTab === "history"
    ? bookings.filter((b) => b.status === "Completed")
    : bookings;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <button onClick={() => navigate("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">My Bookings</h1>
            <p className="text-muted-foreground text-sm">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} found</p>
          </div>
          <Button className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-card gap-2 hover:opacity-90" onClick={() => navigate("/book-slot")}>
            <Wrench className="w-4 h-4" /> Book Service
          </Button>
        </div>

        <div className="flex rounded-xl border border-border overflow-hidden mb-6">
          {[
            { key: "all", label: "All Bookings", Icon: ListChecks },
            { key: "history", label: "Service History", Icon: History },
          ].map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all ${activeTab === key ? "gradient-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"}`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm mb-5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 text-muted-foreground py-16">
            <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> Loading your bookings…
          </div>
        ) : displayed.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border shadow-soft p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-display font-bold text-foreground text-xl mb-2">
              {activeTab === "history" ? "No completed services yet" : "No bookings yet"}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {activeTab === "history" ? "Completed services will appear here." : "Book your first vehicle service."}
            </p>
            {activeTab === "all" && (
              <Button className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-card gap-2 hover:opacity-90" onClick={() => navigate("/book-slot")}>
                <Wrench className="w-4 h-4" /> Book Your First Service
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((booking) => {
              const Cfg = statusConfig[booking.status];
              const VehicleIcon = booking.vehicleType === "car" ? Car : Bike;
              const isPaid = booking.paymentStatus === "Paid";
              const isCompleted = booking.status === "Completed";
              const isCancelledOrRejected = booking.status === "Cancelled" || booking.status === "Rejected";
              const canTrack = trackableStatuses.includes(booking.status);

              return (
                <div key={booking.id} className={`bg-card rounded-2xl border shadow-soft p-5 transition-all hover:shadow-card ${isCancelledOrRejected ? "border-red-100 opacity-80" : "border-border"}`}>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                        <VehicleIcon className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display font-bold text-foreground text-base capitalize">{booking.vehicleType} – {booking.vehicleNumber}</h3>
                          {booking.isQuickService && <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600"><Zap className="w-3 h-3" /> Quick</span>}
                          {isPaid ? (
                            <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600"><IndianRupee className="w-3 h-3" /> Paid</span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700"><Clock className="w-3 h-3" /> Payment: Pending</span>
                          )}
                        </div>
                        <p className="text-muted-foreground text-xs">Booking ID: {booking.id}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border flex items-center gap-1.5 shrink-0 ${Cfg.bg} ${Cfg.color}`}>
                      <Cfg.Icon className="w-3.5 h-3.5" />{booking.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                    {[
                      { Icon: Wrench, label: "Service", value: booking.serviceName },
                      { Icon: MapPin, label: "Pickup", value: booking.pickupAddress },
                      { Icon: Calendar, label: booking.isQuickService ? "Requested Date" : "Date & Time", value: booking.selectedDate ? `${booking.selectedDate}${booking.selectedTime ? ` at ${booking.selectedTime}` : ""}` : new Date(booking.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                      { Icon: Phone, label: "Centre", value: booking.centre?.name },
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

                  {booking.status === "Rejected" && booking.rejectedReason && (
                    <div className="flex items-start gap-2 mb-3 bg-rose-50 border border-rose-200 rounded-xl p-3">
                      <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-rose-600">Rejected by Service Centre</p>
                        <p className="text-xs text-rose-500">{booking.rejectedReason}</p>
                      </div>
                    </div>
                  )}

                  {booking.rating && (
                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="text-xs text-muted-foreground">Your rating:</span>
                      {[1,2,3,4,5].map((s) => <Star key={s} className={`w-3.5 h-3.5 ${s <= booking.rating ? "fill-accent text-accent" : "text-border"}`} />)}
                      {booking.review && <span className="text-xs text-muted-foreground ml-1 italic line-clamp-1">"{booking.review}"</span>}
                    </div>
                  )}

                  {isPaid && (
                    <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground flex-wrap">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Paid via <span className="font-medium text-foreground">{booking.paymentMethod || "Online (Razorpay)"}</span></span>
                      {booking.razorpayPaymentId && (
                        <span className="font-mono text-[11px] text-muted-foreground">({booking.razorpayPaymentId})</span>
                      )}
                    </div>
                  )}

                  {!isCancelledOrRejected && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
                      {canTrack && (
                        <Button size="sm" className="gradient-primary border-0 text-primary-foreground rounded-lg gap-1.5 hover:opacity-90" onClick={() => setTrackingBooking(booking)}>
                          <Navigation className="w-3.5 h-3.5" /> Track
                        </Button>
                      )}
                      {!isPaid && (
                        <Button size="sm" className="gradient-accent border-0 text-accent-foreground rounded-lg gap-1.5 hover:opacity-90" onClick={() => setPaymentBooking(booking)}>
                          <IndianRupee className="w-3.5 h-3.5" /> Pay Now
                        </Button>
                      )}
                      {isCompleted && (
                        <Button size="sm" variant={booking.rating ? "outline" : "secondary"} className="rounded-lg gap-1.5" onClick={() => setRatingBooking(booking)}>
                          <Star className="w-3.5 h-3.5" />{booking.rating ? "View Review" : "Rate Service"}
                        </Button>
                      )}
                      {booking.status === "Pending" && (
                        <Button size="sm" variant="outline" className="rounded-lg gap-1.5 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600 ml-auto" onClick={() => setCancelBooking(booking)}>
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </Button>
                      )}
                    </div>
                  )}

                  {(booking.status === "Completed" || booking.status === "Cancelled" || booking.status === "Rejected") && (
                    <div className="pt-3 border-t border-border flex justify-end">
                      {deleteConfirmId === booking.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Delete this booking?</span>
                          <Button size="sm" className="rounded-lg bg-red-500 hover:bg-red-600 border-0 text-white gap-1" onClick={() => { remove(booking.id); setDeleteConfirmId(null); }}>
                            <Trash2 className="w-3 h-3" /> Yes, Delete
                          </Button>
                          <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" className="rounded-lg gap-1.5 border-border text-muted-foreground hover:text-red-500 hover:border-red-200" onClick={() => setDeleteConfirmId(booking.id)}>
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {trackingBooking && <TrackModal booking={trackingBooking} onClose={() => setTrackingBooking(null)} />}
      {ratingBooking && <RatingReviewModal booking={ratingBooking} onClose={() => setRatingBooking(null)} onSubmit={(rating, review) => { updateRating(ratingBooking.id, rating, review); setRatingBooking(null); }} />}
      {paymentBooking && <PaymentModal booking={paymentBooking} onClose={() => setPaymentBooking(null)} onPay={(method) => updatePayment(paymentBooking.id, method)} onSuccess={() => { setPaymentBooking(null); refresh(); }} />}
      {cancelBooking && <CancelModal canCancel={isCancellable(cancelBooking)} onConfirm={handleCancelConfirm} onClose={() => setCancelBooking(null)} />}

      <Footer />
    </div>
  );
};

export default MyBookings;
