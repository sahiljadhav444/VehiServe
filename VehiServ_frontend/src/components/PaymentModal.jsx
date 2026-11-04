import { useState } from "react";
import {
  X,
  CreditCard,
  Wallet,
  Smartphone,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  AlertCircle,
  Building2,
  Wrench,
  Car,
  Bike,
  QrCode,
  Lock,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { calcTotal, getPriceByName } from "@/lib/service-prices";
import { createPaymentOrder, verifyPayment } from "@/services/paymentApi";

const CelebratoryCoins = () => {
  const coins = [
    { id: 1, left: "10%", delay: "0s", duration: "2.2s", size: 28 },
    { id: 2, left: "22%", delay: "0.2s", duration: "2.6s", size: 36 },
    { id: 3, left: "35%", delay: "0.5s", duration: "2.1s", size: 32 },
    { id: 4, left: "48%", delay: "0.1s", duration: "2.4s", size: 40 },
    { id: 5, left: "62%", delay: "0.4s", duration: "2.3s", size: 30 },
    { id: 6, left: "75%", delay: "0.15s", duration: "2.7s", size: 34 },
    { id: 7, left: "88%", delay: "0.35s", duration: "2.5s", size: 38 },
    { id: 8, left: "15%", delay: "0.6s", duration: "2.2s", size: 26 },
    { id: 9, left: "55%", delay: "0.7s", duration: "2.4s", size: 32 },
    { id: 10, left: "82%", delay: "0.55s", duration: "2.6s", size: 28 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <style>{`
        @keyframes rupeeCoinShower {
          0% {
            transform: translateY(-50px) rotate(0deg) scale(0.6);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          65% {
            transform: translateY(280px) rotate(360deg) scale(1.1);
            opacity: 1;
          }
          80% {
            transform: translateY(260px) rotate(480deg) scale(1);
          }
          100% {
            transform: translateY(380px) rotate(720deg) scale(0.9);
            opacity: 0;
          }
        }
        .rupee-coin {
          animation: rupeeCoinShower ease-in-out forwards;
          background: radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 60%, #b45309 100%);
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.6);
          border: 2px solid #fde047;
        }
      `}</style>
      {coins.map((c) => (
        <div
          key={c.id}
          className="rupee-coin absolute top-0 rounded-full flex items-center justify-center font-bold text-amber-950 font-display select-none"
          style={{
            left: c.left,
            width: `${c.size}px`,
            height: `${c.size}px`,
            fontSize: `${Math.round(c.size * 0.45)}px`,
            animationDelay: c.delay,
            animationDuration: c.duration,
          }}
        >
          ₹
        </div>
      ))}
    </div>
  );
};

const PaymentModal = ({ booking, onClose, onPay, onSuccess }) => {
  const [processing, setProcessing] = useState(false);
  const [processingMsg, setProcessingMsg] = useState("");
  const [paid, setPaid] = useState(null);
  const [payError, setPayError] = useState("");

  const effectiveBasePrice =
    booking.basePrice != null && !isNaN(Number(booking.basePrice))
      ? Number(booking.basePrice)
      : getPriceByName(booking.serviceName, booking.vehicleType);

  const { base, gst, total } = calcTotal(effectiveBasePrice);

  const vehicleIcon = booking.vehicleType?.toLowerCase() === "car" ? Car : Bike;
  const VehicleIconComponent = vehicleIcon;
  const centreName = booking.centre?.name || booking.serviceCenterName || "AutoCare Partner Centre";

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async () => {
    if (processing) return;
    setProcessing(true);
    setPayError("");
    setProcessingMsg("Creating secure payment order...");

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout. Please check your internet connection.");
      }

      // Step 1: Create verified Razorpay Order on Backend
      const orderData = await createPaymentOrder(booking.id);

      setProcessingMsg("Opening Razorpay checkout...");

      // Step 2: Configure Razorpay Checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "VehiServe",
        description: `${orderData.serviceName || booking.serviceName || "Vehicle Service"} Booking #${booking.id}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.customerName || "",
          email: orderData.customerEmail || "",
          contact: orderData.customerPhone || "",
        },
        notes: {
          bookingId: String(booking.id),
          serviceName: orderData.serviceName || booking.serviceName,
          vehicleNumber: orderData.vehicleNumber || booking.vehicleNumber,
        },
        theme: {
          color: "#0f766e", // Teals matching VehiServe primary branding
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            setProcessingMsg("");
            setPayError("Payment was cancelled or closed. You can safely try again whenever ready.");
          },
        },
        handler: async (response) => {
          // Step 3: Backend signature verification
          setProcessing(true);
          setProcessingMsg("Verifying payment security signature...");
          try {
            const verification = await verifyPayment({
              bookingId: booking.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentMethod: "Razorpay Checkout",
            });

            const resolvedBooking = {
              ...booking,
              paymentStatus: "Paid",
              paymentMethod: verification.paymentMethod || "Online (Razorpay)",
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              totalAmount: verification.totalAmount || total,
            };

            setPaid(resolvedBooking);

            if (onPay) {
              await onPay(resolvedBooking.paymentMethod);
            }
          } catch (verifyErr) {
            setPayError(
              verifyErr?.response?.data?.message ||
                verifyErr?.message ||
                "Payment verification failed. Please contact support."
            );
          } finally {
            setProcessing(false);
            setProcessingMsg("");
          }
        },
      };

      const rzpInstance = new window.Razorpay(options);

      rzpInstance.on("payment.failed", (failResponse) => {
        setProcessing(false);
        setProcessingMsg("");
        const errorDesc =
          failResponse.error?.description ||
          failResponse.error?.reason ||
          "Payment transaction failed. Please try a different method.";
        setPayError(errorDesc);
      });

      rzpInstance.open();
    } catch (err) {
      setProcessing(false);
      setProcessingMsg("");
      setPayError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to initiate payment. Please try again."
      );
    }
  };

  // SUCCESS VIEW WITH CELEBRATORY RUPEE COIN ANIMATION
  if (paid) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="relative bg-card rounded-2xl shadow-lift border border-border w-full max-w-md p-6 sm:p-8 animate-scale-in text-center overflow-hidden">
          <CelebratoryCoins />

          <div className="relative z-10">
            <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4 shadow-lift animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-primary-foreground" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Verified by Razorpay
            </div>

            <h3 className="font-display font-bold text-foreground text-2xl mb-1">Payment Successful!</h3>
            <p className="text-muted-foreground text-sm mb-5">
              ₹{total.toLocaleString("en-IN")} received via {paid.paymentMethod || "Razorpay"}
            </p>

            <div className="bg-secondary rounded-xl p-4 text-left mb-6 space-y-2 border border-border/60">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Booking ID</span>
                <span className="font-bold text-foreground">#{paid.id ?? booking.id}</span>
              </div>
              {paid.razorpayPaymentId && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment ID</span>
                  <span className="font-mono text-xs font-semibold text-primary">{paid.razorpayPaymentId}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Vehicle</span>
                <span className="font-medium text-foreground capitalize">
                  {booking.vehicleType} · {booking.vehicleNumber}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service</span>
                <span className="font-medium text-foreground">{paid.serviceName || booking.serviceName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service Centre</span>
                <span className="font-medium text-foreground">{centreName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Base Charge</span>
                <span className="text-foreground">₹{base.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="text-foreground">₹{gst.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-border pt-2">
                <span className="text-muted-foreground font-semibold">Total Paid</span>
                <span className="font-bold text-primary text-base">₹{total.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-border pt-2">
                <span className="text-muted-foreground">Booking Status</span>
                <span className="font-semibold text-foreground">{paid.status || booking.status}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment Status</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                </span>
              </div>
            </div>

            <Button
              className="w-full gradient-primary border-0 text-primary-foreground h-11 rounded-xl hover:opacity-90 font-semibold shadow-card"
              onClick={() => (onSuccess ? onSuccess(paid) : onClose())}
            >
              Done
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // CHECKOUT VIEW
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-md p-6 animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-foreground text-lg">Razorpay Checkout</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Official Secure Payment Gateway
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={processing}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Booking Details Card */}
        <div className="bg-secondary/60 rounded-xl p-4 mb-4 border border-border text-sm space-y-2">
          <div className="flex justify-between items-center pb-1.5 border-b border-border/60">
            <span className="text-xs text-muted-foreground">Booking ID</span>
            <span className="font-bold text-foreground text-xs bg-card px-2 py-0.5 rounded border border-border">
              #{booking.id}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <VehicleIconComponent className="w-3.5 h-3.5 text-primary" /> Vehicle
            </span>
            <span className="font-medium text-foreground capitalize">
              {booking.vehicleType} ({booking.vehicleNumber})
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-primary" /> Service
            </span>
            <span className="font-medium text-foreground">{booking.serviceName}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-primary" /> Centre
            </span>
            <span className="font-medium text-foreground truncate max-w-[180px]">{centreName}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Booking Status</span>
            <span className="font-semibold text-foreground">{booking.status}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Payment Status</span>
            <span className="font-semibold text-amber-600">Pending</span>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="bg-primary-light rounded-xl p-4 mb-4 border border-primary/20 space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Service Price</span>
            <span className="text-foreground">₹{base.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Applicable GST (18%)</span>
            <span className="text-foreground">₹{gst.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between font-bold border-t border-primary/20 pt-2 text-base">
            <span className="text-foreground">Final Payable Amount</span>
            <span className="text-primary font-display text-lg">₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Supported Payment Options Pill Grid */}
        <div className="mb-5">
          <p className="text-xs text-muted-foreground font-medium mb-2">Supported Payment Methods via Razorpay:</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border border-border">
              <Smartphone className="w-4 h-4 text-primary" />
              <span>UPI Apps & ID</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border border-border">
              <QrCode className="w-4 h-4 text-primary" />
              <span>UPI QR Scanner</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border border-border">
              <CreditCard className="w-4 h-4 text-primary" />
              <span>Credit & Debit Cards</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-card border border-border">
              <Wallet className="w-4 h-4 text-primary" />
              <span>NetBanking & Wallets</span>
            </div>
          </div>
        </div>

        {/* Error message if payment failed or was cancelled */}
        {payError && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600 animate-fade-in">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">Payment Incomplete</p>
              <p className="mt-0.5">{payError}</p>
            </div>
          </div>
        )}

        {/* Processing Indicator */}
        {processing ? (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center mb-2 animate-pulse">
            <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm font-semibold text-foreground">Processing your payment...</p>
            <p className="text-xs text-muted-foreground mt-1">
              {processingMsg || "Please do not refresh or close this window."}
            </p>
          </div>
        ) : (
          <Button
            className="w-full gradient-primary border-0 text-primary-foreground h-12 rounded-xl shadow-card hover:opacity-90 font-semibold gap-2 text-base"
            disabled={processing}
            onClick={handleRazorpayPayment}
          >
            {payError ? (
              <>
                <RefreshCw className="w-4 h-4" /> Try Again · Pay ₹{total.toLocaleString("en-IN")}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" /> Pay Now ₹{total.toLocaleString("en-IN")}
              </>
            )}
          </Button>
        )}

        {/* Trust Badge Footer */}
        <p className="text-[11px] text-center text-muted-foreground mt-3 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          Encrypted 256-bit payment by Razorpay. No card details stored.
        </p>
      </div>
    </div>
  );
};

export default PaymentModal;
