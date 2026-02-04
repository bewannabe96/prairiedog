import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "./empty-state";
import { Star, MessageSquare } from "lucide-react";
import type { ReviewInfo } from "@/services/dashboard.service";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${
            i < rating
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export function ReviewList({ reviews }: { reviews: ReviewInfo[] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews"
        description="This pup hasn't received any reviews yet."
      />
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <StarRating rating={review.rating} />
                <p className="text-sm font-medium">{review.skill_title}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(review.created_at * 1000).toLocaleDateString()}
              </span>
            </div>
            {review.comment && (
              <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              By <span className="font-mono">{review.reviewer_pup_id.slice(0, 12)}...</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
