import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, MapPin, Car, Bike, Wrench, Phone, Home, Calendar, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaymentModal from "@/components/PaymentModal";
import { useAuth } from "@/context/AuthContext";

const carServices = {
  general: "General Service",
  oil: "Oil Change",
  tyres: "Tyre Replacement",
  brakes: "Brake Service",
  ac: "AC Service",
  battery: "Battery Replacement",
};

const bikeServices = {
  general: "General Service",
  oil: "Oil Change",
  tyres: "Tyre Replacement",
  chain: "Chain & Sprocket",
  brakes: "Brake Pads",
  wash: "Deep Cleaning",
};

const BookingConfirmed = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const data = location.state || {};
  const [showPayment, setShowPayment] = useState(false);

  const serviceName = data.vehicleType === "car"
    ? carServices[data.selectedService] || data.selectedService
    : bikeServices[data.selectedService] || data.selectedService;

  const bookingId = data.bookingId || `VS${Date.now().toString().slice(-6)}`;

  const details = [
    { icon: data.vehicleType === "car" ? Car : Bike, label: "Vehicle Type", value: data.vehicleType === "car" ? "Car" : "Bike / Scooter" },
    { icon: Wrench, label: "Service", value: serviceName },
    { icon: Calendar, label: "Date & Time", value: `${data.selectedDate}${data.selectedTime ? ` at ${data.selectedTime}` : " (Quick Service)"}` },
    { icon: MapPin, label: "Service Centre", value: data.centre?.name || "AutoCare Pro" },
    { icon: MapPin, label: "Pickup Address", value: data.pickupAddress },
    { icon: Phone, label: "Centre Contact", value: data.centre?.phone || "+91 98200 11234" },
  ].filter((d) => d.value);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1 container mx-auto px-4 py-12 max-w-xl">
        <div className="text-center mb-8 animate-scale-in">
          <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lift">
            <CheckCircle className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Booking Confirmed!</h1>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Your service slot is booked. We will pick up your vehicle at the scheduled time.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 bg-primary-light text-primary text-sm font-semibold px-4 py-2 rounded-full">
            Booking ID: <span className="font-bold">{bookingId}</span>
          </div>
        </div>

        <div className="bg-card rounded-2xl shadow-card border border-border p-6 mb-6 animate-fade-in">
          <h2 className="font-display font-bold text-foreground mb-4">Booking Details</h2>
          <div className="space-y-3">
            {details.map((d) => (
              <div key={d.label} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center shrink-0">
                  <d.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{d.label}</div>
                  <div className="text-sm font-medium text-foreground">{d.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl shadow-soft border border-border p-6 mb-8 animate-fade-in">
          <h2 className="font-display font-bold text-foreground mb-4">What happens next?</h2>
          <div className="space-y-4">
            {[
              { icon: "📲", title: "Confirmation sent",   desc: "A notification has been sent to you and the service centre.", done: true },
              { icon: "🚗", title: "Vehicle Pickup",      desc: `Our team will arrive at your address on ${data.selectedDate}.`, done: false },
              { icon: "🔧", title: "Service in Progress", desc: "Your vehicle will be serviced at the selected centre.", done: false },
              { icon: "🏠", title: "Vehicle Delivered",   desc: "We'll drop your vehicle back to your address once done.", done: false },
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm ${step.done ? "gradient-primary" : "bg-secondary"}`}>
                  {step.done ? <CheckCircle className="w-4 h-4 text-primary-foreground" /> : <span>{step.icon}</span>}
                </div>
                <div>
                  <div className={`text-sm font-semibold ${step.done ? "text-primary" : "text-foreground"}`}>{step.title}</div>
                  <div className="text-xs text-muted-foreground">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {data.bookingId && (
            <Button
              className="w-full gradient-accent border-0 text-accent-foreground h-12 rounded-xl shadow-card hover:opacity-90 gap-2 font-semibold text-base"
              onClick={() => setShowPayment(true)}
            >
              <CreditCard className="w-5 h-5" /> Pay Now via Razorpay
            </Button>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="flex-1 gradient-primary border-0 text-primary-foreground h-11 rounded-xl shadow-card hover:opacity-90 gap-2"
              onClick={() => navigate("/my-bookings")}
            >
              <Wrench className="w-4 h-4" /> View My Bookings
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-11 rounded-xl gap-2"
              onClick={() => navigate("/home")}
            >
              <Home className="w-4 h-4" /> Back to Home
            </Button>
          </div>
        </div>
      </main>

      {showPayment && (
        <PaymentModal
          booking={{
            id: data.bookingId,
            vehicleType: data.vehicleType,
            vehicleNumber: data.vehicleNumber,
            serviceName,
            basePrice: data.basePrice,
            centre: data.centre,
            status: "Pending",
            paymentStatus: "Pending",
          }}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            navigate("/my-bookings");
          }}
        />
      )}

      <Footer />
    </div>
  );
};

export default BookingConfirmed;
