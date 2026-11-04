/**
 * VehiServe Chatbot Service
 * Multi-tier failsafe AI assistant powered by OpenRouter, Hugging Face, and a built-in domain expert engine.
 */

const OPENROUTER_API_KEY =
  import.meta.env.VITE_OPENROUTER_API_KEY || "";

const HUGGINGFACE_API_TOKEN =
  import.meta.env.VITE_HUGGINGFACEHUB_API_TOKEN || "";

// Available models on OpenRouter (in order of preference)
const OPENROUTER_MODELS = [
  "mistralai/mistral-7b-instruct",
  "meta-llama/llama-3.2-3b-instruct:free",
  "meta-llama/llama-3.1-8b-instruct:free",
  "openrouter/auto",
];

/**
 * Builds the comprehensive system prompt tailored for VehiServe and the current user's role.
 */
function buildSystemPrompt(userContext) {
  const role = userContext?.role || "GUEST";
  const name = userContext?.name || "Friend";

  return `You are VehiServe AI Assistant, the intelligent, friendly, and expert support assistant for VehiServe (India's premier vehicle servicing and care platform).

Current User Details:
- Name: ${name}
- Role: ${role} (${
    role === "ADMIN"
      ? "Super Administrator"
      : role === "SERVICE_CENTER_ADMIN"
      ? "Service Centre Partner / Admin"
      : role === "USER"
      ? "Vehicle Owner / Customer"
      : "Guest Visitor"
  })

About VehiServe:
VehiServe connects vehicle owners (Cars & Bikes) with certified service centres for seamless booking, transparent pricing, doorstep pickup & drop, and real-time status tracking.

Service Offerings & Official Pricing (Standard rates + 18% GST):
• Car Services:
  - General Service: ₹1,499 (4–5 hrs, complete inspection, fluids & filters)
  - Oil Change: ₹599 (1 hr, premium engine oil replacement)
  - Tyre Replacement: ₹800 (2 hrs, rotation & balancing)
  - Brake Service: ₹999 (2–3 hrs, pads inspection & rotor cleaning)
  - AC Service: ₹1,299 (3 hrs, gas refill & condenser cleaning)
  - Battery Replacement: ₹3,499 (1 hr, health check & brand new battery)
• Bike Services:
  - General Service: ₹499 (2–3 hrs, tuning, brakes, chain lube)
  - Oil Change: ₹299 (45 mins, synthetic/semi-synthetic oil)
  - Tyre Replacement: ₹400 (1 hr)
  - Chain & Sprocket: ₹699 (2 hrs)
  - Brake Pads: ₹399 (1 hr)
  - Deep Cleaning / Wash: ₹199 (1 hr)

Role-Specific Guidelines:
1. For CUSTOMERS / USERS:
   - Booking: Go to 'Book a Service' -> Select vehicle type -> choose service -> pick slot or Quick Service (no appointment, first-come first-served) -> choose Doorstep Pickup or Self Drop -> select nearest Service Centre -> Confirm.
   - Payments: Online via Razorpay (UPI, Credit/Debit card, Netbanking) or Cash at the centre.
   - Tracking: Check live status anytime on the 'My Bookings' page.
   - Cancellation: Free cancellation up to 4 hours before the appointment slot (or within 5-min grace period). Refunds credit within 3-5 business days.
   - Warranty: 30-day warranty on all service and parts.

2. For SERVICE CENTRE ADMINS:
   - Portal: Access at '/admin/service-center'.
   - Status Flow: Pending -> Accepted (Accept booking) -> On the Way (Vehicle dispatched/ready) -> Completed (Service finished & delivered).
   - Rejection: Can reject a booking if slots are full or parts unavailable by providing a mandatory reason.
   - Customer Details: View vehicle number, model, customer contact, service type, and pickup address directly on each booking card.
   - Payment Verification: Check whether status is 'Paid' (Razorpay online) or 'Unpaid' (collect cash/card at centre).

3. For SUPER ADMINS:
   - Portal: Access at '/admin' (Admin Dashboard).
   - Service Centre Approvals: Review pending centre applications under 'Pending Approvals' tab -> Click Approve or Reject.
   - Centre Management: Add new verified centres, edit details (city, address, rating, status), or remove inactive centres.
   - Platform Analytics: Monitor total platform bookings, revenue, active centres, and customer satisfaction.
   - User Management: View registered accounts and manage platform access.

Instructions:
- Provide helpful, clear, and direct answers.
- Tailor your response to the user's role (${role}).
- Format replies cleanly using bullet points or short paragraphs where applicable.
- Never say you don't know without providing useful guidance or pointing them to the right page in VehiServe.`;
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
          temperature: 0.6,
          max_tokens: 500,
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
      // Try next model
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
          parameters: { max_new_tokens: 400, temperature: 0.7, return_full_text: false },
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
 * Built-in Domain Knowledge Engine (Tertiary Zero-Fail Offline Fallback).
 * Comprehensively covers all questions for Users, Service Centres, and Admins.
 */
function getDomainFallbackAnswer(question, userContext) {
  const q = (question || "").toLowerCase();
  const role = userContext?.role || "GUEST";

  // --- 1. ADMIN QUESTIONS ---
  if (role === "ADMIN" || q.includes("admin") || q.includes("super admin")) {
    if (q.includes("approve") || q.includes("registration") || q.includes("pending")) {
      return `**Service Centre Approvals:**\n1. Navigate to the **Admin Dashboard** (\`/admin\`).\n2. Scroll down to the **Pending Registrations** tab.\n3. Review the centre's business details, city, and contact number.\n4. Click **Approve** to immediately activate the centre or **Reject** with a reason if details are incomplete.`;
    }
    if (q.includes("add centre") || q.includes("new centre") || q.includes("create centre")) {
      return `**Adding a New Service Centre:**\n1. In the **Admin Dashboard**, click the **+ Add Service Centre** button.\n2. Enter the centre name, city, full address, phone number, and initial rating.\n3. Set status to **Approved** and click **Save Changes** to publish it to customers.`;
    }
    if (q.includes("revenue") || q.includes("stat") || q.includes("metric") || q.includes("earning")) {
      return `**Platform Metrics & Revenue:**\n- View the top stat cards on the **Admin Dashboard** for **Total Bookings**, **Active Bookings**, **Completed Services**, and **Platform Revenue**.\n- Individual booking payment statuses (**Paid** via Razorpay vs **Unpaid**) are color-coded for fast audit.`;
    }
    if (q.includes("user") || q.includes("customer") || q.includes("delete user")) {
      return `**User Management:**\n- Super Admins can view all registered platform users under the **Users** tab on the Admin Dashboard.\n- You can delete inactive, spam, or suspended accounts by clicking the trash icon next to the user record.`;
    }
  }

  // --- 2. SERVICE CENTRE ADMIN QUESTIONS ---
  if (role === "SERVICE_CENTER_ADMIN" || q.includes("service centre") || q.includes("service center") || q.includes("centre admin")) {
    if (q.includes("accept") || q.includes("status") || q.includes("workflow") || q.includes("update status")) {
      return `**Booking Workflow & Status Progression:**\n1. **Pending:** Newly requested booking. Click **Accept** to confirm slot & assign bay.\n2. **Accepted:** Vehicle received or mechanic preparing. Once servicing is underway/dispatched, click **Mark On the Way**.\n3. **On the Way:** Vehicle being test-driven or en route for drop-off. Click **Mark Completed** upon customer handover.\n4. **Reject:** If fully booked or parts are missing, click **Reject Booking** and type a short reason for the customer.`;
    }
    if (q.includes("reject") || q.includes("cancel booking") || q.includes("decline")) {
      return `**Rejecting a Booking:**\n- On any **Pending** booking card in \`/admin/service-center\`, click the **Reject** button.\n- A dialog opens where you can provide a reason (e.g. *'Slots full on this date'* or *'Parts out of stock'*).\n- The customer will immediately see this status updated on their 'My Bookings' screen.`;
    }
    if (q.includes("quick") || q.includes("express") || q.includes("walk in")) {
      return `**Handling Quick Service:**\n- Bookings marked with the yellow **⚡ Quick** badge have no fixed time slot.\n- Please service these on a first-come, first-served queue as soon as the vehicle arrives at your workshop.`;
    }
    if (q.includes("payment") || q.includes("unpaid") || q.includes("collect")) {
      return `**Payment Verification:**\n- If the booking badge says **Paid (Green)**: The customer has already paid online via Razorpay.\n- If the booking badge says **Unpaid (Gray)**: Please collect the bill amount (Cash, UPI, or Card) at your centre before releasing the vehicle.`;
    }
  }

  // --- 3. CUSTOMER / USER QUESTIONS ---
  // Pricing
  if (q.includes("price") || q.includes("cost") || q.includes("charge") || q.includes("rate") || q.includes("how much") || q.includes("fee")) {
    if (q.includes("bike") || q.includes("two wheeler")) {
      return `**Bike Service Prices (excl. 18% GST):**\n- **General Service:** ₹499 (2–3 hrs)\n- **Oil Change:** ₹299 (45 mins)\n- **Tyre Replacement:** ₹400 (1 hr)\n- **Chain & Sprocket:** ₹699 (2 hrs)\n- **Brake Pads:** ₹399 (1 hr)\n- **Deep Cleaning / Wash:** ₹199 (1 hr)`;
    }
    return `**Service Pricing Overview (excl. 18% GST):**\n\n**🚗 Car Services:**\n- General Service: ₹1,499 (4–5 hrs)\n- Oil Change: ₹599 (1 hr)\n- Tyre Replacement: ₹800 (2 hrs)\n- Brake Service: ₹999 (2–3 hrs)\n- AC Service: ₹1,299 (3 hrs)\n- Battery Replacement: ₹3,499 (1 hr)\n\n**🏍️ Bike Services:**\n- General Service: ₹499 | Oil Change: ₹299 | Deep Cleaning: ₹199 | Brakes: ₹399`;
  }

  // Booking process
  if (q.includes("book") || q.includes("appointment") || q.includes("schedule") || q.includes("slot")) {
    return `**How to Book a Service in 4 Simple Steps:**\n1. Click **Book a Service** from the navigation bar.\n2. Choose your vehicle type (**Car** or **Bike**) and select required service.\n3. Choose your preferred **Date & Time Slot** (or pick **Quick Service** for urgent walk-in queue).\n4. Select **Doorstep Pickup** or **Self Drop**, pick your nearest service centre, and confirm!`;
  }

  // Doorstep pickup & drop
  if (q.includes("pickup") || q.includes("drop") || q.includes("doorstep") || q.includes("home")) {
    return `**Doorstep Pickup & Delivery:**\n- Yes! VehiServe provides doorstep pickup and drop.\n- Simply check **"Include Doorstep Pickup & Drop"** during booking and enter your address.\n- A verified service executive will pick up your vehicle and return it gleaming clean after service.`;
  }

  // Cancellation & refund
  if (q.includes("cancel") || q.includes("cancellation") || q.includes("refund")) {
    return `**Cancellation & Refund Policy:**\n- You can cancel any scheduled booking up to **4 hours before** the appointment time from your **'My Bookings'** page.\n- For newly booked appointments, a 5-minute instant cancellation grace period is also available.\n- Online payments through Razorpay are refunded directly to your original payment method within **3–5 business days**.`;
  }

  // Payment methods
  if (q.includes("payment") || q.includes("pay") || q.includes("upi") || q.includes("razorpay") || q.includes("card") || q.includes("cash")) {
    return `**Payment Methods Accepted:**\n- **Online Payment:** Secure Razorpay gateway supporting all UPI apps (Google Pay, PhonePe, Paytm), Credit/Debit cards, Net Banking, and Wallets.\n- **Pay at Service Centre:** Pay in Cash or Card once the service is completed and inspected.`;
  }

  // Tracking
  if (q.includes("track") || q.includes("status") || q.includes("progress") || q.includes("where is")) {
    return `**Tracking Your Booking:**\n- Visit **'My Bookings'** from the top menu.\n- You will see live real-time status badges: **Pending** -> **Accepted** -> **On the Way** -> **Completed**.\n- You also receive SMS and Email notifications at each milestone.`;
  }

  // Warranty
  if (q.includes("warranty") || q.includes("guarantee")) {
    return `**30-Day Service Warranty:**\n- Every service booked on VehiServe comes with a **30-day / 1,000 km warranty**.\n- If any issue arises related to the performed job, our partner centre will resolve it at zero extra labor cost.`;
  }

  // Greeting / General help
  if (q.includes("hello") || q.includes("hi") || q.includes("hey") || q.includes("namaste") || q.includes("who are you")) {
    return `Hello ${userContext?.name ? userContext.name : ""}! 👋 I am your **VehiServe AI Assistant**.\n\nI can help you with:\n- 📅 Booking appointments & choosing slots\n- 💰 Transparent pricing for Cars and Bikes\n- 🚗 Doorstep pickup & drop status\n- ⏱️ Live tracking under 'My Bookings'\n- 🏢 Service Centre & Admin operations\n\nHow can I help you today?`;
  }

  // Contact support
  if (q.includes("contact") || q.includes("support") || q.includes("phone") || q.includes("email") || q.includes("help")) {
    return `**VehiServe Customer Support:**\n- 📞 Toll-Free Helpline: **1800-123-VEHI (8344)**\n- 📧 Email: **support@vehiserve.com**\n- 🕒 Operating Hours: 8:00 AM – 9:00 PM (Monday – Sunday)\n- Or visit our **Contact Us** page from the footer to send a direct message.`;
  }

  // Universal smart fallback
  return `Thank you for asking! In **VehiServe**:\n- **For Customers:** You can book Car & Bike servicing with transparent pricing, choose doorstep pickup, and track live status under **'My Bookings'**.\n- **For Service Centres:** Manage incoming slots, accept bookings, mark progress, and record offline payments under **'/admin/service-center'**.\n- **For Super Admins:** Approve pending centres, review platform metrics, and manage users under **'/admin'**.\n\nFeel free to ask specifically about prices, booking steps, cancellations, or centre workflows!`;
}

/**
 * Main failsafe response generator.
 * OpenRouter -> Hugging Face -> Domain Engine.
 * Guaranteed to return a high quality answer without any failure.
 */
export async function getChatbotResponse(question, conversationHistory = [], userContext = {}) {
  const systemPrompt = buildSystemPrompt(userContext);

  // Format messages array for Chat Completions API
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
    if (reply) return reply;
  } catch (openRouterErr) {
    console.warn("VehiServe AI: OpenRouter failed, attempting Hugging Face fallback...", openRouterErr.message);
  }

  // --- Tier 2: Hugging Face AI ---
  try {
    const promptString = `${systemPrompt}\n\nUser: ${question}\nAssistant:`;
    const reply = await callHuggingFace(promptString);
    if (reply) return reply;
  } catch (hfErr) {
    console.warn("VehiServe AI: Hugging Face fallback failed, falling back to local domain engine...", hfErr.message);
  }

  // --- Tier 3: Zero-Fail Local Domain Expert Engine ---
  return getDomainFallbackAnswer(question, userContext);
}

