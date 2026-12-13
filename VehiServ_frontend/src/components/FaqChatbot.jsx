import { useState, useRef, useEffect } from "react";
import {
  MessageCircle, Send, X, Bot, User, Sparkles, RotateCcw,
  Shield, Building2, Wrench, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { getChatbotResponse } from "@/services/chatbotService";

// Role-tailored quick questions
const roleQuickQuestions = {
  ADMIN: [
    "Show platform stats",
    "How to approve a service centre?",
    "Show all bookings",
    "User management guidelines?",
  ],
  SERVICE_CENTER_ADMIN: [
    "Show my bookings",
    "How to update booking status?",
    "How to handle Quick Service?",
    "Payment verification rules?",
  ],
  USER: [
    "Show my bookings",
    "What are car and bike service prices?",
    "How do I book a service?",
    "Do you offer doorstep pickup & drop?",
    "Cancellation & refund policy?",
  ],
  DEFAULT: [
    "How do I book a service?",
    "What are car and bike service prices?",
    "Do you offer doorstep pickup & drop?",
    "Cancellation & refund policy?",
    "How long does general service take?",
  ],
};

/**
 * Lightweight formatted text renderer for bold text, bullet points, and line breaks.
 */
const FormattedMessage = ({ text }) => {
  if (!text) return null;

  // Split by double newline or single newline
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        // Handle bullet points
        const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("• ") || trimmed.startsWith("* ");
        const content = isBullet ? trimmed.replace(/^[-•*]\s*/, "") : trimmed;

        // Simple bold parser: **text**
        const parts = content.split(/(\*\*.*?\*\*)/g);
        const rendered = parts.map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pIdx} className="font-semibold text-foreground">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-primary font-bold mt-0.5">•</span>
              <span className="flex-1">{rendered}</span>
            </div>
          );
        }

        return <div key={idx}>{rendered}</div>;
      })}
    </div>
  );
};

const getInitialGreeting = (user) => {
  if (user?.role === "ADMIN") {
    return `Welcome, Admin ${user.name || ""}! 🛡️ I am your VehiServe AI Assistant. I have live access to platform stats, bookings, users, and pending service centre registrations. How can I assist you today?`;
  }
  if (user?.role === "SERVICE_CENTER_ADMIN") {
    return `Hello, Partner ${user.name || ""}! 🏢 I am your VehiServe Partner AI. I can look up bookings for your service centre by ID, track statuses, and verify payments. What can I do for you?`;
  }
  if (user?.name) {
    return `Hi ${user.name}! 👋 I am your VehiServe AI Assistant. Ask me about any of your bookings (e.g. "details of booking #5"), pricing, slots, or doorstep pickup!`;
  }
  return "Hi there! 👋 I am your VehiServe AI Assistant. Ask me anything about vehicle servicing, transparent pricing, booking slots, or doorstep pickup!";
};

const FaqChatbot = () => {
  const { user, loading: authLoading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const roleKey =
    user?.role === "ADMIN"
      ? "ADMIN"
      : user?.role === "SERVICE_CENTER_ADMIN"
      ? "SERVICE_CENTER_ADMIN"
      : user
      ? "USER"
      : "DEFAULT";

  const chatSessionKey = user?.id
    ? `vehiserve_chat_user_${user.id}`
    : user?.email
    ? `vehiserve_chat_user_${user.email}`
    : "vehiserve_chat_guest";

  const [messages, setMessages] = useState(() => [{ role: "bot", text: getInitialGreeting(user) }]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  // Restore or initialize per-user chat session whenever login state changes
  useEffect(() => {
    if (authLoading) return;
    try {
      const saved = sessionStorage.getItem(chatSessionKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // Ignore corrupt session storage
    }
    setMessages([{ role: "bot", text: getInitialGreeting(user) }]);
  }, [chatSessionKey, authLoading, user]);

  // Persist messages for current logged-in user session
  useEffect(() => {
    if (authLoading) return;
    try {
      sessionStorage.setItem(chatSessionKey, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, chatSessionKey, authLoading]);

  const handleSend = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || isThinking) return;

    const userMsg = { role: "user", text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setIsThinking(true);

    try {
      const botReply = await getChatbotResponse(text, newHistory, user);
      setMessages((prev) => [...prev, { role: "bot", text: botReply }]);
    } catch (err) {
      console.error("Chatbot unexpected error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "I am ready to help! Please ask about your bookings, vehicle service pricing, booking steps, or centre management.",
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleReset = () => {
    const fresh = [{ role: "bot", text: getInitialGreeting(user) }];
    setMessages(fresh);
    try {
      sessionStorage.setItem(chatSessionKey, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
  };

  const quickQuestions = roleQuickQuestions[roleKey] || roleQuickQuestions.DEFAULT;

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 px-4 py-3 rounded-full gradient-primary shadow-lift text-primary-foreground hover:scale-105 active:scale-95 transition-all animate-bounce"
        aria-label="Open AI Assistant"
      >
        <div className="relative">
          <MessageCircle className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent"></span>
          </span>
        </div>
        <span className="text-xs font-semibold tracking-wide hidden sm:inline">
          {user?.role === "ADMIN" ? "Admin AI" : user?.role === "SERVICE_CENTER_ADMIN" ? "Partner AI" : "VehiServe AI"}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 sm:bottom-6 right-3 sm:right-6 z-50 w-[92vw] sm:w-[390px] h-[540px] max-h-[85vh] flex flex-col bg-card rounded-2xl shadow-lift border border-border overflow-hidden animate-scale-in">
      {/* Header */}
      <div className="gradient-primary px-4 py-3 flex items-center justify-between text-primary-foreground select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
            {user?.role === "ADMIN" ? (
              <Shield className="w-4 h-4 text-primary-foreground" />
            ) : user?.role === "SERVICE_CENTER_ADMIN" ? (
              <Building2 className="w-4 h-4 text-primary-foreground" />
            ) : (
              <Sparkles className="w-4 h-4 text-accent" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm">
                {user?.role === "ADMIN"
                  ? "Admin AI Assistant"
                  : user?.role === "SERVICE_CENTER_ADMIN"
                  ? "Partner AI Assistant"
                  : "VehiServe AI Assistant"}
              </span>
              <span className="text-[10px] bg-accent/30 text-accent-foreground px-1.5 py-0.2 rounded-full font-mono">
                AI Live
              </span>
            </div>
            <p className="text-[11px] text-primary-foreground/80 leading-none mt-0.5">
              Ask anything • Instant smart answers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleReset}
            title="Reset conversation"
            className="p-1.5 rounded-lg text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            title="Close chat"
            className="p-1.5 rounded-lg text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-background/50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "bot" && (
              <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center shrink-0 mt-0.5 text-primary-foreground shadow-soft">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-soft transition-all ${
                msg.role === "user"
                  ? "gradient-primary text-primary-foreground rounded-br-xs"
                  : "bg-card border border-border text-foreground rounded-bl-xs"
              }`}
            >
              <FormattedMessage text={msg.text} />
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center shrink-0 mt-0.5 text-accent">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {/* Thinking indicator */}
        {isThinking && (
          <div className="flex gap-2.5 justify-start items-center animate-fade-in">
            <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center shrink-0 text-primary-foreground">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-xs px-3.5 py-2.5 text-xs text-muted-foreground flex items-center gap-2 shadow-soft">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              <span>Thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length <= 3 && !isThinking && (
        <div className="px-3 py-2 bg-secondary/30 border-t border-border flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
          {quickQuestions.map((q) => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="text-[11px] bg-secondary hover:bg-secondary/80 text-secondary-foreground px-2.5 py-1 rounded-full transition-all border border-border/60 hover:scale-[1.02] text-left"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-3 bg-card border-t border-border flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            user?.role === "ADMIN"
              ? "Ask admin or platform question..."
              : user?.role === "SERVICE_CENTER_ADMIN"
              ? "Ask about bookings or operations..."
              : "Ask about services, prices, booking..."
          }
          disabled={isThinking}
          className="flex-1 bg-secondary/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-ring transition-colors disabled:opacity-50"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || isThinking}
          className="gradient-primary border-0 text-primary-foreground h-9 w-9 rounded-xl shrink-0 hover:opacity-90 transition-all disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};

export default FaqChatbot;
