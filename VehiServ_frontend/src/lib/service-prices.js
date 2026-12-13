/**
 * Single source of truth for service prices.
 */

export const carServices = [
  { id: "general",  name: "General Service",      price: 1499, time: "4–5 hrs", icon: "🔧" },
  { id: "oil",      name: "Oil Change",            price: 599,  time: "1 hr",   icon: "🛢️" },
  { id: "tyres",    name: "Tyre Replacement",      price: 800,  time: "2 hrs",  icon: "🛞" },
  { id: "brakes",   name: "Brake Service",         price: 999,  time: "2–3 hrs",icon: "🧯" },
  { id: "ac",       name: "AC Service",            price: 1299, time: "3 hrs",  icon: "❄️" },
  { id: "battery",  name: "Battery Replacement",   price: 3499, time: "1 hr",   icon: "🔋" },
];

export const bikeServices = [
  { id: "general",  name: "General Service",       price: 499,  time: "2–3 hrs",icon: "🔧" },
  { id: "oil",      name: "Oil Change",             price: 299,  time: "45 min", icon: "🛢️" },
  { id: "tyres",    name: "Tyre Replacement",       price: 400,  time: "1 hr",   icon: "🛞" },
  { id: "chain",    name: "Chain & Sprocket",       price: 699,  time: "2 hrs",  icon: "⚙️" },
  { id: "brakes",   name: "Brake Pads",             price: 399,  time: "1 hr",   icon: "🧯" },
  { id: "wash",     name: "Deep Cleaning",          price: 199,  time: "1 hr",   icon: "🪣" },
];

export const GST_RATE = 0.18;

export const getPriceByIdAndType = (serviceId, vehicleType) => {
  const type = (vehicleType || "").toLowerCase().trim();
  const list = type === "bike" ? bikeServices : carServices;
  const found = list.find((s) => s.id?.toLowerCase() === serviceId?.toLowerCase());
  return found?.price ?? (type === "bike" ? 499 : 999);
};

export const getPriceByName = (serviceName, vehicleType) => {
  const type = (vehicleType || "").toLowerCase().trim();
  const list =
    type === "bike" ? bikeServices :
    type === "car"  ? carServices :
    [...carServices, ...bikeServices];
  const found = list.find(
    (s) => s.name.toLowerCase() === serviceName?.toLowerCase()?.trim()
  );
  return found?.price ?? (type === "bike" ? 499 : 999);
};

export const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

export const calcTotal = (basePrice) => {
  const base = Number(basePrice) || 0;
  const gst = Math.round(base * GST_RATE);
  return { base, gst, total: base + gst };
};

