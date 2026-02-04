import { Star } from "lucide-react";

export function RatingDisplay({ rating, count }: { rating: number; count?: number }) {
  if (rating === 0) {
    return <span className="text-sm text-muted-foreground">No ratings</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-3.5 fill-amber-400 text-amber-400" />
      <span className="font-medium">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-muted-foreground">({count})</span>
      )}
    </span>
  );
}
