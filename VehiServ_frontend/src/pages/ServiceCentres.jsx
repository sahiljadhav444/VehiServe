import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MapPin, Star, Phone, Clock, CheckCircle, ArrowLeft, Navigation, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createBooking } from "@/services/bookingApi";
import { listCentres } from "@/services/serviceCenterApi";
import { apiErrorMessage } from "@/services/api";
import { getPriceByIdAndType } from "@/lib/service-prices";
import { useAuth } from "@/context/AuthContext";

const carServiceNames = {
  general: "General Service", oil: "Oil Change", tyres: "Tyre Replacement",
  brakes: "Brake Service", ac: "AC Service", battery: "Battery Replacement",
};
const bikeServiceNames = {
  general: "General Service", oil: "Oil Change", tyres: "Tyre Replacement",
  chain: "Chain & Sprocket", brakes: "Brake Pads", wash: "Deep Cleaning",
};

const ServiceCentres = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const booking = location.state || {};
  const [selected, setSelected] = useState(null);
  const [booking_done, setBookingDone] = useState(false);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listCentres()
      .then(setCentres)
      .catch((err) => setError(apiErrorMessage(err, "Could not load service centres.")))
      .finally(() => setLoading(false));
  }, []);

  const handleConfirm = async () => {
    setBookingDone(true);
    setError("");
    const centre = centres.find((c) => c.id === selected);
    const serviceNames = booking.vehicleType === "car" ? carServiceNames : bikeServiceNames;
    const serviceName = serviceNames[booking.selectedService] || booking.selectedService;

    try {
      const saved = await createBooking({
        serviceCenterId: centre.id,
        vehicleType: booking.vehicleType,
        vehicleNumber: booking.vehicleNumber,
        serviceId: booking.selectedService,
        serviceName,
        basePrice: getPriceByIdAndType(booking.selectedService, booking.vehicleType),
        scheduledDate: booking.selectedDate,
        scheduledTime: booking.selectedTime || "",
        pickupAddress: booking.pickupAddress,
        quickService: !!booking.isQuickService,
      });
      navigate("/booking-confirmed", {
        state: { ...booking, centreId: centre.id, centre, bookingId: saved.id },
      });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not confirm your booking."));
      setBookingDone(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to booking
        </button>

        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Nearby Service Centres</h1>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-8">
          <Navigation className="w-4 h-4 text-primary" />
          Showing centres near: <span className="font-medium text-foreground">{booking.pickupAddress || "Your location"}</span>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm mb-5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 text-muted-foreground py-16">
            <Loader2 className="w-5 h-5 animate-spin text-primary" /> Loading service centres…
          </div>
        ) : centres.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border shadow-soft p-12 text-center mb-8">
            <p className="text-muted-foreground text-sm">No service centres are available right now.</p>
          </div>
        ) : (
        <div className="space-y-4 mb-8">
          {centres.map((centre) => (
            <button
              key={centre.id}
              onClick={() => setSelected(centre.id)}
              className={`w-full text-left rounded-2xl p-5 border-2 transition-all shadow-soft hover:shadow-card ${
                selected === centre.id
                  ? "border-primary bg-primary-light"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className={`font-display font-bold text-base ${selected === centre.id ? "text-primary" : "text-foreground"}`}>
                      {centre.name}
                    </h3>
                  </div>

                  <div className="flex items-start gap-1.5 text-muted-foreground text-sm mb-2">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    {centre.address}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {centre.rating != null && (
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {centre.rating}
                      </span>
                    )}
                    {centre.city && (
                      <span className="flex items-center gap-1">
                        <Navigation className="w-3.5 h-3.5 text-primary" />
                        {centre.city}
                      </span>
                    )}
                    {centre.timings && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {centre.timings}
                      </span>
                    )}
                    {centre.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {centre.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-all ${
                  selected === centre.id ? "border-primary gradient-primary" : "border-border"
                }`}>
                  {selected === centre.id && <CheckCircle className="w-4 h-4 text-primary-foreground" />}
                </div>
              </div>
            </button>
          ))}
        </div>
        )}

        <Button
          className="w-full gradient-primary border-0 text-primary-foreground h-12 rounded-xl shadow-card hover:opacity-90 text-base font-semibold gap-2"
          disabled={!selected || booking_done}
          onClick={handleConfirm}
        >
          {booking_done ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
              Confirming Booking...
            </span>
          ) : (
            <>Confirm Booking <CheckCircle className="w-5 h-5" /></>
          )}
        </Button>
      </main>

      <Footer />
    </div>
  );
};

export default ServiceCentres;
