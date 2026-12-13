import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const RatingReviewModal = ({ booking, onClose, onSubmit }) => {
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(booking.rating ?? 0);
  const [review, setReview] = useState(booking.review ?? "");
  const [submitted, setSubmitted] = useState(!!booking.rating);

  const handleSubmit = () => {
    if (selected === 0) return;
    onSubmit(selected, review);
    setSubmitted(true);
  };

  const labels = {
    1: "Poor", 2: "Fair", 3: "Good", 4: "Great", 5: "Excellent!"
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-md p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-foreground text-lg">
            {submitted ? "Your Rating" : "Rate Your Service"}
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-secondary rounded-xl p-3 mb-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
            <Star className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{booking.serviceName}</p>
            <p className="text-xs text-muted-foreground">{booking.centre?.name} · #{booking.id}</p>
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              disabled={submitted}
              onMouseEnter={() => !submitted && setHovered(star)}
              onMouseLeave={() => !submitted && setHovered(0)}
              onClick={() => !submitted && setSelected(star)}
              className="transition-transform hover:scale-110 disabled:cursor-default"
            >
              <Star
                className={`w-10 h-10 transition-colors ${
                  star <= (hovered || selected)
                    ? "fill-accent text-accent"
                    : "text-border"
                }`}
              />
            </button>
          ))}
        </div>

        {(hovered || selected) > 0 && (
          <p className="text-center text-sm font-semibold text-accent mb-4">
            {labels[hovered || selected]}
          </p>
        )}

        <textarea
          value={review}
          onChange={(e) => !submitted && setReview(e.target.value)}
          disabled={submitted}
          placeholder="Share your experience (optional)..."
          rows={3}
          className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none mb-4 disabled:opacity-70"
        />

        {submitted && booking.rating && (
          <div className="bg-primary-light rounded-xl p-3 mb-4">
            <p className="text-xs font-semibold text-primary mb-1">✓ Review submitted</p>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className={`w-4 h-4 ${s <= booking.rating ? "fill-accent text-accent" : "text-border"}`} />
              ))}
            </div>
            {booking.review && <p className="text-sm text-foreground mt-1">"{booking.review}"</p>}
          </div>
        )}

        <Button
          className="w-full gradient-primary border-0 text-primary-foreground rounded-xl hover:opacity-90"
          onClick={submitted ? onClose : handleSubmit}
          disabled={!submitted && selected === 0}
        >
          {submitted ? "Close" : "Submit Review"}
        </Button>
      </div>
    </div>
  );
};

export default RatingReviewModal;
