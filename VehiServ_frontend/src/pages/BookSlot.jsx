import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowLeft, Car, Bike, Calendar, Clock, MapPin, ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { carServices, bikeServices, formatPrice } from "@/lib/service-prices";

const timeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];

const BookSlot = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initVehicle = searchParams.get("vehicle") || "";

  const [step, setStep] = useState(initVehicle ? 2 : 1);
  const [vehicleType, setVehicleType] = useState(initVehicle);
  const [selectedService, setSelectedService] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [isQuickService, setIsQuickService] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");

  const services = vehicleType === "car" ? carServices : bikeServices;

  const canGoNext = () => {
    if (step === 1) return vehicleType !== "";
    if (step === 2) return selectedService !== "";
    if (step === 3) {
      if (isQuickService) return selectedDate !== "";
      return selectedDate !== "" && selectedTime !== "";
    }
    if (step === 4) return vehicleNumber !== "" && pickupAddress !== "";
    return false;
  };

  const handleNext = () => {
    if (step === 4) {
      navigate("/service-centres", {
        state: { vehicleType, selectedService, selectedDate, selectedTime, vehicleNumber, pickupAddress, isQuickService },
      });
      return;
    }
    setStep(step + 1);
  };

  const steps = ["Vehicle", "Service", "Schedule", "Details"];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "User"} userRole={user?.role} />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-6">Book a Service Slot</h1>
          <div className="flex items-center gap-2">
            {steps.map((s, i) => {
              const num = i + 1;
              const active = num === step;
              const done = num < step;
              return (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`flex items-center gap-2 ${i < steps.length - 1 ? "flex-1" : ""}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-all
                      ${done ? "gradient-primary text-primary-foreground" : active ? "border-2 border-primary text-primary bg-primary-light" : "bg-secondary text-muted-foreground"}`}>
                      {done ? "✓" : num}
                    </div>
                    <span className={`text-xs font-medium hidden sm:block ${active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground"}`}>
                      {s}
                    </span>
                    {i < steps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all ${done ? "bg-primary" : "bg-border"}`} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card rounded-2xl shadow-card border border-border p-6 md:p-8 animate-fade-in">

          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-bold text-foreground mb-1">Select Vehicle Type</h2>
              <p className="text-muted-foreground text-sm mb-6">What type of vehicle needs servicing?</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { type: "car", label: "Car", Icon: Car, emoji: "🚗", desc: "Hatchback, Sedan, SUV…" },
                  { type: "bike", label: "Bike / Scooter", Icon: Bike, emoji: "🏍️", desc: "Any 2-wheeler" },
                ].map(({ type, label, Icon, emoji, desc }) => (
                  <button
                    key={type}
                    onClick={() => setVehicleType(type)}
                    className={`rounded-2xl p-6 border-2 transition-all text-left ${
                      vehicleType === type
                        ? "border-primary bg-primary-light shadow-card"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="text-4xl mb-3">{emoji}</div>
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className={`w-4 h-4 ${vehicleType === type ? "text-primary" : "text-muted-foreground"}`} />
                      <span className={`font-display font-bold ${vehicleType === type ? "text-primary" : "text-foreground"}`}>{label}</span>
                    </div>
                    <p className="text-muted-foreground text-xs">{desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-xl font-bold text-foreground mb-1">Select Service</h2>
              <p className="text-muted-foreground text-sm mb-6">What do you need done on your {vehicleType}?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedService(s.id)}
                    className={`flex items-center gap-4 rounded-xl p-4 border-2 transition-all text-left ${
                      selectedService === s.id
                        ? "border-primary bg-primary-light"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="text-2xl">{s.icon}</div>
                    <div className="flex-1">
                      <div className={`font-semibold text-sm ${selectedService === s.id ? "text-primary" : "text-foreground"}`}>{s.name}</div>
                      <div className="text-muted-foreground text-xs">{s.time}</div>
                    </div>
                    <div className={`text-sm font-bold ${selectedService === s.id ? "text-primary" : "text-muted-foreground"}`}>
                      {formatPrice(s.price)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-xl font-bold text-foreground mb-1">Pick Date & Time</h2>
              <p className="text-muted-foreground text-sm mb-5">When should we pick up your vehicle?</p>

              <button
                onClick={() => {
                  const nextState = !isQuickService;
                  setIsQuickService(nextState);
                  setSelectedTime("");
                  if (nextState && !selectedDate) {
                    setSelectedDate(new Date().toISOString().split("T")[0]);
                  }
                }}
                className={`w-full flex items-center gap-4 rounded-xl p-4 border-2 transition-all text-left mb-5 ${
                  isQuickService
                    ? "border-primary bg-primary-light"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isQuickService ? "gradient-primary" : "bg-secondary"}`}>
                  <Zap className={`w-5 h-5 ${isQuickService ? "text-primary-foreground" : "text-muted-foreground"}`} />
                </div>
                <div className="flex-1">
                  <div className={`font-semibold text-sm ${isQuickService ? "text-primary" : "text-foreground"}`}>Quick Service</div>
                  <div className="text-muted-foreground text-xs">No time slot needed — we'll send a technician as soon as possible.</div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${isQuickService ? "border-primary gradient-primary" : "border-border"}`}>
                  {isQuickService && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                </div>
              </button>

              <div className="space-y-5">
                <div>
                  <Label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Calendar className="w-4 h-4 text-primary" /> {isQuickService ? "Preferred Date (ASAP)" : "Preferred Date"}
                  </Label>
                  <Input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="h-11 rounded-xl border-border focus-visible:ring-primary"
                  />
                </div>

                {!isQuickService && (
                  <div>
                    <Label className="flex items-center gap-2 text-sm font-medium mb-3">
                      <Clock className="w-4 h-4 text-primary" /> Preferred Time Slot
                    </Label>
                    <div className="grid grid-cols-4 gap-2">
                      {timeSlots.map((t) => (
                        <button
                          key={t}
                          onClick={() => setSelectedTime(t)}
                          className={`py-2 rounded-xl text-xs font-medium border-2 transition-all ${
                            selectedTime === t
                              ? "border-primary bg-primary-light text-primary"
                              : "border-border hover:border-primary/40 text-muted-foreground"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isQuickService && (
                  <div className="bg-primary-light border border-primary/20 rounded-xl p-4">
                    <p className="text-primary text-sm font-semibold flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Quick Service Request
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      A technician will be assigned to you at the earliest available time on {selectedDate || "your chosen date"}. You'll be notified via SMS.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-xl font-bold text-foreground mb-1">Vehicle & Pickup Details</h2>
              <p className="text-muted-foreground text-sm mb-6">We'll pick up from your address at the scheduled time.</p>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">Vehicle Number</Label>
                  <Input
                    placeholder="e.g. MH 12 AB 1234"
                    className="h-11 rounded-xl border-border focus-visible:ring-primary uppercase"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <Label className="flex items-center gap-2 text-sm font-medium mb-1.5">
                    <MapPin className="w-4 h-4 text-primary" /> Pickup Address
                  </Label>
                  <textarea
                    rows={3}
                    placeholder="Enter your full pickup address with landmark..."
                    className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                  />
                </div>
              </div>

              {selectedService && (() => {
                const svc = services.find(s => s.id === selectedService);
                return svc ? (
                  <div className="mt-5 bg-primary-light rounded-xl p-4 border border-primary/20">
                    <p className="text-primary font-semibold text-sm mb-2">Booking Summary</p>
                    <div className="space-y-1 text-sm text-foreground/70">
                      <div className="flex justify-between"><span>Vehicle</span><span className="font-medium text-foreground capitalize">{vehicleType}</span></div>
                      <div className="flex justify-between"><span>Service</span><span className="font-medium text-foreground">{svc.name}</span></div>
                      <div className="flex justify-between"><span>Price (excl. GST)</span><span className="font-medium text-foreground">{formatPrice(svc.price)}</span></div>
                      <div className="flex justify-between"><span>GST (18%)</span><span className="font-medium text-foreground">{formatPrice(Math.round(svc.price * 0.18))}</span></div>
                      <div className="flex justify-between border-t border-primary/20 pt-1 mt-1">
                        <span className="font-semibold text-foreground">Total</span>
                        <span className="font-bold text-primary">{formatPrice(svc.price + Math.round(svc.price * 0.18))}</span>
                      </div>
                      <div className="flex justify-between"><span>Date</span><span className="font-medium text-foreground">{selectedDate}</span></div>
                      {isQuickService ? (
                        <div className="flex justify-between"><span>Type</span><span className="font-medium text-primary flex items-center gap-1"><Zap className="w-3 h-3" /> Quick Service</span></div>
                      ) : (
                        <div className="flex justify-between"><span>Time</span><span className="font-medium text-foreground">{selectedTime}</span></div>
                      )}
                    </div>
                  </div>
                ) : null;
              })()}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => step === 1 ? navigate("/home") : setStep(step - 1)}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <Button
            className={`border-0 shadow-card gap-2 ${canGoNext() ? "gradient-primary text-primary-foreground hover:opacity-90" : "bg-muted text-muted-foreground cursor-not-allowed"}`}
            disabled={!canGoNext()}
            onClick={handleNext}
          >
            {step === 4 ? <>Find Service Centres <ChevronRight className="w-4 h-4" /></> : <>Next <ArrowRight className="w-4 h-4" /></>}
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BookSlot;
