/**
 * VehiServe Chatbot Service
 * Role-aware, live-data-connected AI assistant powered by OpenRouter, Hugging Face,
 * and a built-in data-aware domain expert engine.
 */

import { getMyBookings, getScBookings, getAllBookings } from "@/services/bookingApi";
import { listCentres, listRegistrations } from "@/services/serviceCenterApi";
import { listUsers, getStats } from "@/services/adminApi";

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "";
const HUGGINGFACE_API_TOKEN = import.meta.env.VITE_HUGGINGFACEHUB_API_TOKEN || "";

const OPENROUTER_MODELS = [
  "mistralai/mistral-7b-instruct",
  "meta-llama/llama-3.2-3b-instruct:free",
  "meta-llama/llama-3.1-8b-instruct:free",
  "openrouter/auto",
];

/**
 * Fetch real-time, role-scoped data from the Spring Boot backend using the logged-in user's JWT.
 */
export async function fetchLiveChatbotContext(user) {
  const role = user?.role || "GUEST";
  const context = {
    isLoggedIn: !!user,
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          centreId: user.centreId ?? user.serviceCenterId ?? null,
        }
      : null,
    bookings: [],
    centres: [],
    stats: null,
    users: [],
    registrations: [],
    backendReachable: false,
  };

  try {
    const centresPromise = listCentres()
      .then((data) => ({ ok: true, data }))
      .catch(() => ({ ok: false, data: [] }));

    if (!user) {
      const centresRes = await centresPromise;
      context.centres = centresRes.data || [];
      context.backendReachable = centresRes.ok;
      return context;
    }

    if (role === "ADMIN") {
      const [centresRes, bookingsRes, statsRes, usersRes, regsRes] = await Promise.allSettled([
        centresPromise,
        getAllBookings(),
        getStats(),
        listUsers(),
        listRegistrations("all"),
      ]);

      const cVal = centresRes.status === "fulfilled" ? centresRes.value : { ok: false, data: [] };
      context.centres = cVal.data || [];
      context.bookings = bookingsRes.status === "fulfilled" ? bookingsRes.value : [];
      context.stats = statsRes.status === "fulfilled" ? statsRes.value : null;
      context.users = usersRes.status === "fulfilled" ? usersRes.value : [];
      context.registrations = regsRes.status === "fulfilled" ? regsRes.value : [];
      context.backendReachable =
        cVal.ok ||
        bookingsRes.status === "fulfilled" ||
        statsRes.status === "fulfilled" ||
        usersRes.status === "fulfilled";
      return context;
    }

    if (role === "SERVICE_CENTER_ADMIN") {
      const [centresRes, scBookingsRes] = await Promise.allSettled([
        centresPromise,
        getScBookings(),
      ]);

      const cVal = centresRes.status === "fulfilled" ? centresRes.value : { ok: false, data: [] };
      context.centres = cVal.data || [];
      context.bookings = scBookingsRes.status === "fulfilled" ? scBookingsRes.value : [];
      context.backendReachable = cVal.ok || scBookingsRes.status === "fulfilled";
      return context;
    }

    // Standard Customer (USER)
    const [centresRes, myBookingsRes] = await Promise.allSettled([
      centresPromise,
      getMyBookings(),
    ]);

    const cVal = centresRes.status === "fulfilled" ? centresRes.value : { ok: false, data: [] };
    context.centres = cVal.data || [];
    context.bookings = myBookingsRes.status === "fulfilled" ? myBookingsRes.value : [];
    context.backendReachable = cVal.ok || myBookingsRes.status === "fulfilled";
    return context;
  } catch {
    return context;
  }
}

/**
 * Extract a numeric booking ID from the current question or recent conversation turns.
 */
function extractBookingId(question, conversationHistory = []) {
  const q = String(question || "");

  // Direct booking reference patterns: "booking id is 5", "booking #5", "id: 5", "#5", "booking 5"
  const directPatterns = [
    /booking\s*(?:id|no\.?|number|#)?\s*(?:is|=|:)?\s*#?\s*(\d+)/i,
    /#(\d+)\b/,
    /\bid\s*(?:is|=|:)?\s*#?\s*(\d+)/i,
  ];

  for (const regex of directPatterns) {
    const match = q.match(regex);
    if (match && match[1]) {
      return Number(match[1]);
    }
  }

  // Follow-up pronoun reference ("its status", "that booking", "this booking", "cancel it")
  const isFollowUp = /\b(it|its|that|this)\b/i.test(q);
  if (isFollowUp && conversationHistory.length > 0) {
    for (let i = conversationHistory.length - 1; i >= Math.max(0, conversationHistory.length - 4); i--) {
      const prevText = conversationHistory[i]?.text || "";
      for (const regex of directPatterns) {
        const match = prevText.match(regex);
        if (match && match[1]) {
          return Number(match[1]);
        }
      }
    }
  }

  return null;
}

/**
 * Format a single booking object into a clean human-readable card string.
 */
function formatBookingDetails(b, role = "USER") {
  const lines = [
    `**Booking #${b.id} Details:**`,
    `- **Status:** ${b.status}${b.isQuickService ? " (⚡ Quick Service)" : ""}`,
    `- **Service:** ${b.serviceName || "N/A"}`,
    `- **Vehicle:** ${(b.vehicleType || "").toUpperCase()}${b.vehicleName ? ` — ${b.vehicleName}` : ""} (${b.vehicleNumber || "N/A"})`,
    `- **Appointment:** ${b.selectedDate || "N/A"}${b.selectedTime ? ` at ${b.selectedTime}` : b.isQuickService ? " (Walk-in / First-come first-served)" : ""}`,
    `- **Service Centre:** ${b.centre?.name || "N/A"}${b.centre?.phone ? ` (${b.centre.phone})` : ""}`,
    `- **Pickup / Drop:** ${b.pickupAddress ? b.pickupAddress : "Self Drop at Service Centre"}`,
    `- **Payment:** ${b.paymentStatus || "Pending"}${b.totalAmount ? ` • Total ₹${Number(b.totalAmount).toLocaleString("en-IN")}` : b.basePrice ? ` • Base ₹${Number(b.basePrice).toLocaleString("en-IN")}` : ""}${b.paymentMethod ? ` via ${b.paymentMethod}` : ""}${b.razorpayPaymentId ? ` (Txn: ${b.razorpayPaymentId})` : ""}`,
  ];

  if (role === "ADMIN" || role === "SERVICE_CENTER_ADMIN") {
    lines.push(`- **Customer:** ${b.customerName || "N/A"}${b.customerPhone ? ` • ${b.customerPhone}` : ""}${b.customerEmail ? ` (${b.customerEmail})` : ""}`);
  }

  if (b.rejectedReason) {
    lines.push(`- **Rejection Reason:** ${b.rejectedReason}`);
  }
  if (b.rating) {
    lines.push(`- **Your Rating:** ${b.rating}/5 ★${b.review ? ` — "${b.review}"` : ""}`);
  }

  return lines.join("\n");
}

function summarizeBookingForPrompt(b) {
  return `ID #${b.id} | Status: ${b.status} | Service: ${b.serviceName} | Vehicle: ${b.vehicleType} ${b.vehicleName || ""} (${b.vehicleNumber}) | Date: ${b.selectedDate} ${b.selectedTime || (b.isQuickService ? "Quick Service" : "")} | Centre: ${b.centre?.name || "N/A"} (Phone: ${b.centre?.phone || "N/A"}) | Pickup: ${b.pickupAddress || "Self Drop"} | Payment: ${b.paymentStatus} (Amount: ₹${b.totalAmount || b.basePrice || 0}, Method: ${b.paymentMethod || "N/A"}, Txn: ${b.razorpayPaymentId || "N/A"}) | Customer: ${b.customerName || "N/A"} (${b.customerEmail || "N/A"}, ${b.customerPhone || "N/A"})${b.rejectedReason ? ` | RejectedReason: ${b.rejectedReason}` : ""}`;
}

/**
 * Builds the comprehensive system prompt including real-time logged-in user data.
 */
function buildSystemPrompt(liveContext, targetBookingId = null) {
  const user = liveContext?.user;
  const role = user?.role || "GUEST";
  const name = user?.name || "Guest";
  const bookings = liveContext?.bookings || [];
  const centres = liveContext?.centres || [];

  // Prioritize the requested booking ID if present so it's never truncated
  const orderedBookings = [...bookings];
  if (targetBookingId != null) {
    orderedBookings.sort((a, b) => (Number(a.id) === targetBookingId ? -1 : Number(b.id) === targetBookingId ? 1 : 0));
  }

  const bookingSection = !liveContext?.isLoggedIn
    ? "User is NOT logged in (Guest). They must sign in to view personal bookings."
    : !liveContext?.backendReachable
    ? "Backend server is currently unreachable; live bookings could not be fetched."
    : orderedBookings.length === 0
    ? "No bookings found for this account."
    : orderedBookings.slice(0, 25).map(summarizeBookingForPrompt).join("\n");

  const centresSection =
    centres.length > 0
      ? centres
          .slice(0, 20)
          .map((c) => `Centre #${c.id}: ${c.name} (${c.city}) | Address: ${c.address} | Phone: ${c.phone} | Rating: ${c.rating} | Status: ${c.status}`)
          .join("\n")
      : "No service centre list available.";

  let adminSection = "";
  if (role === "ADMIN" && liveContext?.isLoggedIn) {
    const stats = liveContext.stats;
    const pendingRegs = (liveContext.registrations || []).filter((r) => r.status === "pending");
    adminSection = `
Live Admin Platform Data:
- Stats: Users=${stats?.users ?? liveContext.users.length}, Centres=${stats?.centres ?? centres.length}, Total Bookings=${stats?.bookings ?? bookings.length}, Completed=${stats?.completed ?? 0}
- Pending Service Centre Registrations (${pendingRegs.length}): ${
      pendingRegs.length > 0
        ? pendingRegs.map((r) => `#${r.id} ${r.name} (${r.city}, Owner: ${r.ownerName})`).join("; ")
        : "None"
    }`;
  }

  return `You are VehiServe AI Assistant, the intelligent support assistant for VehiServe (India's vehicle servicing platform).

CRITICAL INSTRUCTION ON DATA ACCESS:
You HAVE direct, real-time access to the logged-in user's profile and live database records provided below under "LIVE DATABASE CONTEXT".
- NEVER say "I can't look up booking records" or "I don't have access to your bookings".
- ALWAYS answer directly using the exact booking IDs, statuses, prices, vehicles, centres, and profile data below.
- If a requested booking ID is not listed in the user's bookings below, clearly state that it was not found under their logged-in account and list the booking IDs that DO exist for them.

Current Logged-In User:
- Logged In: ${liveContext?.isLoggedIn ? "Yes" : "No (Guest)"}
- User ID: ${user?.id ?? "N/A"}
- Name: ${name}
- Email: ${user?.email ?? "N/A"}
- Role: ${role}
- Assigned Centre ID: ${user?.centreId ?? "N/A"}

LIVE DATABASE CONTEXT:
Backend Reachable: ${liveContext?.backendReachable ? "Yes" : "No"}
Bookings Visible to This User (${bookings.length} total):
${bookingSection}

Service Centres (${centres.length} total):
${centresSection}
${adminSection}

Service Offerings & Standard Pricing (+ 18% GST):
- Car: General Service ₹1,499 (4-5 hrs), Oil Change ₹599 (1 hr), Tyre Replacement ₹800 (2 hrs), Brake Service ₹999 (2-3 hrs), AC Service ₹1,299 (3 hrs), Battery Replacement ₹3,499 (1 hr).
- Bike: General Service ₹499 (2-3 hrs), Oil Change ₹299 (45 mins), Tyre Replacement ₹400 (1 hr), Chain & Sprocket ₹699 (2 hrs), Brake Pads ₹399 (1 hr), Deep Cleaning ₹199 (1 hr).

Platform Policies:
- Booking steps: Book a Service -> Vehicle type -> Service -> Date & Time (or Quick Service) -> Doorstep Pickup or Self Drop -> Service Centre -> Confirm.
- Cancellation: Users can cancel from 'My Bookings' within the 5-minute grace window after booking (or contact the centre before service starts). Refunds take 3-5 business days.
- Payments: Razorpay online (UPI, Cards, Netbanking, Wallets) or pay at centre.
- Warranty: 30-day service warranty.

Keep responses concise, accurate, and formatted cleanly with markdown bullets and bold labels.`;
}

/**
 * Deterministically answers direct personal/data lookup queries directly from live PostgreSQL records
 * so booking lookups, user profile queries, and booking lists are 100% accurate and instant.
 */
function tryDirectLiveDataAnswer(question, conversationHistory, liveContext) {
  const q = (question || "").toLowerCase().trim();
  const role = liveContext?.user?.role || "GUEST";
  const bookings = liveContext?.bookings || [];
  const centres = liveContext?.centres || [];
  const bookingId = extractBookingId(question, conversationHistory);

  // 1. Specific booking ID lookup (e.g., "my booking id is 5 so tell me the details of my booking")
  const isPureLookupOrDetailAsk =
    bookingId != null &&
    /\b(detail|details|info|information|status|tell me|show|what is|check|find|get|lookup|look up|about)\b/i.test(q);

  if (bookingId != null) {
    if (!liveContext.isLoggedIn) {
      return `Please **Sign In** first so I can securely access your account and show the details for **Booking #${bookingId}**.`;
    }
    if (!liveContext.backendReachable) {
      return `I cannot fetch **Booking #${bookingId}** right now because the backend server is unreachable. Please make sure the Spring Boot backend is running on port **8081** and try again.`;
    }

    const match = bookings.find((b) => Number(b.id) === Number(bookingId));
    if (!match) {
      if (bookings.length === 0) {
        return `I checked your logged-in account (**${liveContext.user.email}**), and there are currently **no bookings** associated with it, so **Booking #${bookingId}** was not found.`;
      }
      const available = bookings
        .slice(0, 10)
        .map((b) => `- **#${b.id}**: ${b.serviceName} (${b.vehicleNumber}) — *${b.status}*`)
        .join("\n");
      return `**Booking #${bookingId}** was not found under your logged-in account (**${liveContext.user.email}**).\n\nHere are the bookings available on your account:\n${available}\n\nAsk me about any of those booking IDs for full details!`;
    }

    if (isPureLookupOrDetailAsk) {
      return formatBookingDetails(match, role);
    }
  }

  // 2. "Show my bookings" / "all my bookings" / "latest booking" / "pending bookings"
  const asksAllBookings =
    /\b(my bookings?|all bookings?|list bookings?|show bookings?|recent bookings?|latest bookings?|last bookings?|pending bookings?|how many bookings?)\b/i.test(q);
  if (asksAllBookings) {
    if (!liveContext.isLoggedIn) {
      return `You are currently browsing as a Guest. Please **Sign In** to view your bookings.`;
    }
    if (!liveContext.backendReachable) {
      return `Unable to load your bookings right now because the backend server is unreachable.`;
    }
    const filteredBookings = /\bpending\b/i.test(q)
      ? bookings.filter((b) => b.status === "Pending")
      : bookings;
    if (filteredBookings.length === 0) {
      return /\bpending\b/i.test(q)
        ? `You currently have **0 pending bookings** (${bookings.length} total).`
        : `You currently have **0 bookings** on your account (**${liveContext.user.email}**). You can schedule one anytime from **Book a Service**!`;
    }
    if (/\b(latest|recent|last)\b/i.test(q)) {
      return formatBookingDetails(filteredBookings[0], role);
    }
    const list = filteredBookings
      .slice(0, 10)
      .map(
        (b) =>
          `- **Booking #${b.id}** — ${b.serviceName} (${b.vehicleNumber}) • **${b.status}** • ${b.paymentStatus} • ${b.selectedDate || "Quick Service"}`
      )
      .join("\n");
    return `Found **${filteredBookings.length} booking(s)**${role === "USER" ? ` under **${liveContext.user.email}**` : ""}:\n${list}\n\nAsk me *"details of booking #<id>"* to inspect any specific booking!`;
  }

  // 2b. Admin platform stats / pending service centre registrations
  if (role === "ADMIN" && /\b(platform stats|show stats|admin stats|statistics|summary)\b/i.test(q)) {
    if (!liveContext.backendReachable) {
      return `Unable to fetch live platform stats right now because the backend server is unreachable.`;
    }
    const s = liveContext.stats || {};
    const pendingRegs = (liveContext.registrations || []).filter((r) => r.status === "pending");
    const paidBookings = bookings.filter((b) => b.paymentStatus === "Paid");
    const totalRevenue = paidBookings.reduce((sum, b) => sum + Number(b.totalAmount || b.basePrice || 0), 0);
    return `**Live Platform Stats:**\n- **Total Users:** ${s.users ?? liveContext.users.length}\n- **Service Centres:** ${s.centres ?? centres.length}\n- **Total Bookings:** ${s.bookings ?? bookings.length}\n- **Completed Services:** ${s.completed ?? 0}\n- **Paid Bookings Revenue:** ₹${totalRevenue.toLocaleString("en-IN")} (${paidBookings.length} paid)\n- **Pending Centre Registrations:** ${pendingRegs.length}`;
  }

  // 3. "Who am I" / "my account" / "my login details"
  const asksProfile =
    /\b(who am i|my profile|my account|my details|logged in as|my email|my role|login data)\b/i.test(q);
  if (asksProfile) {
    if (!liveContext.isLoggedIn) {
      return `You are not currently logged in (browsing as **Guest**). Click **Login** in the navigation bar to sign in.`;
    }
    return `**Your Logged-In Account:**\n- **Name:** ${liveContext.user.name}\n- **Email:** ${liveContext.user.email}\n- **Role:** ${role}\n- **User ID:** #${liveContext.user.id}${liveContext.user.centreId ? `\n- **Assigned Service Centre ID:** #${liveContext.user.centreId}` : ""}\n- **Visible Bookings:** ${bookings.length}`;
  }

  // 4. Service centres list query
  const asksCentres = /\b(list|show|available|all|nearby|which)\s+(?:service\s+)?cent(?:er|re)s?\b/i.test(q);
  if (asksCentres && centres.length > 0) {
    const approved = centres.filter((c) => c.status === "approved" || role === "ADMIN");
    if (approved.length > 0) {
      const list = approved
        .slice(0, 10)
        .map((c) => `- **${c.name}** (${c.city}) — ${c.address} • ⭐ ${c.rating} • 📞 ${c.phone}`)
        .join("\n");
      return `**Available Service Centres (${approved.length}):**\n${list}`;
    }
  }

  return null;
}

/**
 * Checks if an LLM accidentally generated a false refusal claiming it cannot access booking records.
 */
function looksLikeRefusal(text) {
  if (!text) return true;
  const lower = text.toLowerCase();
  return (
    lower.includes("can't look up booking") ||
    lower.includes("can’t look up booking") ||
    lower.includes("cannot look up booking") ||
    lower.includes("cannot access your booking") ||
    lower.includes("don't have access to your") ||
    lower.includes("do not have access to") ||
    lower.includes("unable to access") ||
    lower.includes("cannot verify the details for booking")
  );
}

/**
 * Call OpenRouter API with fallback models.
 */
async function callOpenRouter(messages) {
  if (!OPENROUTER_API_KEY) throw new Error("No OpenRouter API key configured");
  let lastError = null;

  for (const model of OPENROUTER_MODELS) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "http://localhost:8080",
          "X-Title": "VehiServe AI Assistant",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_tokens: 550,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenRouter (${model}) status ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content && content.trim()) {
        return content.trim();
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("OpenRouter models unavailable");
}

/**
 * Call Hugging Face Inference API as secondary AI fallback.
 */
async function callHuggingFace(prompt) {
  if (!HUGGINGFACE_API_TOKEN) throw new Error("No Hugging Face token configured");
  const models = [
    "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
    "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta",
  ];

  for (const url of models) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: { max_new_tokens: 450, temperature: 0.5, return_full_text: false },
        }),
      });

      if (!response.ok) continue;

      const data = await response.json();
      const text = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
      if (text && text.trim()) {
        return text.trim();
      }
    } catch {
      // Continue to next
    }
  }

  throw new Error("Hugging Face API unavailable");
}

/**
 * Built-in Data-Aware Domain Knowledge Engine (Zero-Fail Fallback).
 * Uses live user, booking, centre, and admin data whenever available.
 */
function getDomainFallbackAnswer(question, conversationHistory, liveContext) {
  const q = (question || "").toLowerCase();
  const user = liveContext?.user;
  const role = user?.role || "GUEST";
  const bookings = liveContext?.bookings || [];

  // Check if a specific booking ID was mentioned even in a broader question
  const bookingId = extractBookingId(question, conversationHistory);
  if (bookingId != null) {
    if (!liveContext?.isLoggedIn) {
      return `Please **Sign In** first so I can look up **Booking #${bookingId}** for you.`;
    }
    const match = bookings.find((b) => Number(b.id) === Number(bookingId));
    if (match) {
      return formatBookingDetails(match, role);
    }
    return `**Booking #${bookingId}** was not found under your account (**${user?.email}**).${
      bookings.length > 0
        ? ` Your bookings: ${bookings.slice(0, 8).map((b) => `#${b.id} (${b.status})`).join(", ")}.`
        : " You currently have no bookings."
    }`;
  }

  // --- 1. ADMIN QUESTIONS ---
  if (role === "ADMIN" || q.includes("admin") || q.includes("super admin")) {
    if (q.includes("approve") || q.includes("registration") || q.includes("pending")) {
      const pendingRegs = (liveContext?.registrations || []).filter((r) => r.status === "pending");
      const liveNote =
        liveContext?.backendReachable
          ? `\n\n**Live Status:** Currently **${pendingRegs.length}** pending registration(s)${
              pendingRegs.length > 0 ? `: ${pendingRegs.map((r) => `#${r.id} ${r.name} (${r.city})`).join(", ")}` : "."
            }`
          : "";
      return `**Service Centre Approvals:**\n1. Navigate to the **Admin Dashboard** (\`/admin\`).\n2. Open the **Pending Registrations** tab.\n3. Review the centre's details and click **Approve** or **Reject**.${liveNote}`;
    }
    if (q.includes("add centre") || q.includes("new centre") || q.includes("create centre")) {
      return `**Adding a New Service Centre:**\n1. In the **Admin Dashboard**, click **+ Add Service Centre**.\n2. Enter name, city, address, phone, and rating.\n3. Set status to **Approved** and click **Save Changes**.`;
    }
    if (q.includes("revenue") || q.includes("stat") || q.includes("metric") || q.includes("earning")) {
      const s = liveContext?.stats;
      const liveStats = s
        ? `\n\n**Live Platform Stats:**\n- **Total Users:** ${s.users}\n- **Service Centres:** ${s.centres}\n- **Total Bookings:** ${s.bookings}\n- **Completed Services:** ${s.completed}`
        : "";
      return `**Platform Metrics & Revenue:**\nView total users, bookings, completed services, and payment statuses (**Paid** vs **Unpaid**) on the **Admin Dashboard** (\`/admin\`).${liveStats}`;
    }
    if (q.includes("user") || q.includes("customer") || q.includes("delete user")) {
      return `**User Management:**\nSuper Admins can view all **${liveContext?.users?.length || ""}** registered users under the **Users** tab on the Admin Dashboard and remove accounts if needed.`;
    }
  }

  // --- 2. SERVICE CENTRE ADMIN QUESTIONS ---
  if (role === "SERVICE_CENTER_ADMIN" || q.includes("service centre") || q.includes("service center") || q.includes("centre admin")) {
    if (q.includes("accept") || q.includes("status") || q.includes("workflow") || q.includes("update status")) {
      const pendingCount = bookings.filter((b) => b.status === "Pending").length;
      return `**Booking Workflow & Status Progression:**\n1. **Pending** -> Click **Accept**\n2. **Accepted** -> Click **Mark On the Way**\n3. **On the Way** -> Click **Mark Completed**\n4. **Reject** -> Provide a reason.${
        liveContext?.backendReachable ? `\n\nYou currently have **${pendingCount} Pending** booking(s) out of **${bookings.length} total** at your centre.` : ""
      }`;
    }
    if (q.includes("reject") || q.includes("cancel booking") || q.includes("decline")) {
      return `**Rejecting a Booking:**\nOn any **Pending** booking card in \`/admin/service-center\`, click **Reject** and enter a reason for the customer.`;
    }
    if (q.includes("quick") || q.includes("express") || q.includes("walk in")) {
      return `**Handling Quick Service:**\nBookings marked **⚡ Quick** have no fixed slot—service them on a first-come, first-served basis when the vehicle arrives.`;
    }
    if (q.includes("payment") || q.includes("unpaid") || q.includes("collect")) {
      return `**Payment Verification:**\n- **Paid (Green):** Already paid online via Razorpay.\n- **Unpaid (Gray):** Collect payment at your centre before vehicle handover.`;
    }
  }

  // --- 3. CUSTOMER / GENERAL QUESTIONS ---
  if (q.includes("price") || q.includes("cost") || q.includes("charge") || q.includes("rate") || q.includes("how much") || q.includes("fee")) {
    if (q.includes("bike") || q.includes("two wheeler")) {
      return `**Bike Service Prices (excl. 18% GST):**\n- **General Service:** ₹499 (2–3 hrs)\n- **Oil Change:** ₹299 (45 mins)\n- **Tyre Replacement:** ₹400 (1 hr)\n- **Chain & Sprocket:** ₹699 (2 hrs)\n- **Brake Pads:** ₹399 (1 hr)\n- **Deep Cleaning:** ₹199 (1 hr)`;
    }
    return `**Service Pricing Overview (excl. 18% GST):**\n\n**🚗 Car Services:**\n- General Service: ₹1,499 | Oil Change: ₹599 | Tyre Replacement: ₹800\n- Brake Service: ₹999 | AC Service: ₹1,299 | Battery Replacement: ₹3,499\n\n**🏍️ Bike Services:**\n- General Service: ₹499 | Oil Change: ₹299 | Deep Cleaning: ₹199 | Brakes: ₹399`;
  }

  if (q.includes("book") || q.includes("appointment") || q.includes("schedule") || q.includes("slot")) {
    return `**How to Book a Service:**\n1. Click **Book a Service** from the navigation bar.\n2. Choose **Car** or **Bike** and select a service.\n3. Pick a **Date & Time Slot** (or **Quick Service**).\n4. Choose **Doorstep Pickup** or **Self Drop**, select your service centre, and confirm!`;
  }

  if (q.includes("pickup") || q.includes("drop") || q.includes("doorstep") || q.includes("home")) {
    return `**Doorstep Pickup & Delivery:**\nYes! Check **"Include Doorstep Pickup & Drop"** during booking and provide your address.`;
  }

  if (q.includes("cancel") || q.includes("cancellation") || q.includes("refund")) {
    return `**Cancellation & Refund Policy:**\n- You can cancel a booking from **My Bookings** within the **5-minute** grace window after booking.\n- Online Razorpay refunds are credited within **3–5 business days**.`;
  }

  if (q.includes("payment") || q.includes("pay") || q.includes("upi") || q.includes("razorpay") || q.includes("card") || q.includes("cash")) {
    return `**Payment Methods Accepted:**\n- **Online:** Razorpay (UPI, Credit/Debit Cards, Net Banking, Wallets)\n- **Offline:** Cash or Card at the service centre.`;
  }

  if (q.includes("track") || q.includes("status") || q.includes("progress") || q.includes("where is")) {
    if (liveContext?.isLoggedIn && bookings.length > 0) {
      const recent = bookings.slice(0, 5).map((b) => `- **#${b.id}** (${b.serviceName}): **${b.status}**`).join("\n");
      return `**Your Recent Booking Statuses:**\n${recent}\n\nAsk *"details of booking #<id>"* for complete details on any booking!`;
    }
    return `**Tracking Your Booking:**\nOpen **My Bookings** from the top menu to view real-time status: **Pending** -> **Accepted** -> **On the Way** -> **Completed**.`;
  }

  if (q.includes("warranty") || q.includes("guarantee")) {
    return `**30-Day Service Warranty:**\nAll services include a **30-day warranty** covering the performed service work.`;
  }

  if (q.includes("hello") || q.includes("hi") || q.includes("hey") || q.includes("namaste") || q.includes("who are you")) {
    return `Hello${user?.name ? ` ${user.name}` : ""}! 👋 I'm your **VehiServe AI Assistant**.\n\n${
      liveContext?.isLoggedIn
        ? `You are signed in as **${user.name}** (${role}) with **${bookings.length} booking(s)** visible.\n`
        : ""
    }Ask me about:\n- 🔍 Any specific booking (e.g., *"details of booking #5"*)\n- 💰 Car & Bike service pricing\n- 📅 Booking, pickup, cancellations & payments`;
  }

  if (q.includes("contact") || q.includes("support") || q.includes("phone") || q.includes("email") || q.includes("help")) {
    return `**VehiServe Support:**\n- 📞 Helpline: **1800-123-VEHI (8344)**\n- 📧 Email: **support@vehiserve.com**\n- Or visit the **Contact Us** page.`;
  }

  return `I'm here to help${user?.name ? `, ${user.name}` : ""}! You can ask me:\n- *"Tell me details of booking #5"* (for your live booking status & payment info)\n- *"Show my bookings"*\n- *"What are the car and bike service prices?"*\n- *"How do I cancel or pay for a booking?"*`;
}

/**
 * Main failsafe response generator.
 * Fetches live logged-in user data -> Direct Lookup (if exact data query) -> OpenRouter -> Hugging Face -> Data-Aware Domain Engine.
 */
export async function getChatbotResponse(question, conversationHistory = [], user = null) {
  // 1. Always fetch live authenticated context for the logged-in user
  const liveContext = await fetchLiveChatbotContext(user);
  const targetBookingId = extractBookingId(question, conversationHistory);

  // 2. Check if this is a direct live-data query (exact booking lookup, booking list, profile, centres)
  const directAnswer = tryDirectLiveDataAnswer(question, conversationHistory, liveContext);
  if (directAnswer) {
    return directAnswer;
  }

  // 3. Build rich prompt with live user & booking context
  const systemPrompt = buildSystemPrompt(liveContext, targetBookingId);
  const messages = [
    { role: "system", content: systemPrompt },
    ...conversationHistory.slice(-6).map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text,
    })),
    { role: "user", content: question },
  ];

  // --- Tier 1: OpenRouter AI ---
  try {
    const reply = await callOpenRouter(messages);
    if (reply && !looksLikeRefusal(reply)) return reply;
  } catch (openRouterErr) {
    console.warn("VehiServe AI: OpenRouter failed, attempting Hugging Face fallback...", openRouterErr.message);
  }

  // --- Tier 2: Hugging Face AI ---
  try {
    const promptString = `${systemPrompt}\n\nUser: ${question}\nAssistant:`;
    const reply = await callHuggingFace(promptString);
    if (reply && !looksLikeRefusal(reply)) return reply;
  } catch (hfErr) {
    console.warn("VehiServe AI: Hugging Face fallback failed, falling back to local domain engine...", hfErr.message);
  }

  // --- Tier 3: Zero-Fail Data-Aware Domain Engine ---
  return getDomainFallbackAnswer(question, conversationHistory, liveContext);
}
