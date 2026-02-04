import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "./status-badge";
import { RatingDisplay } from "./rating-display";
import { Wrench, ShoppingCart } from "lucide-react";
import type { PupSummary } from "@/services/dashboard.service";

export function PupCard({ pup }: { pup: PupSummary }) {
  return (
    <Link href={`/dashboard/pups/${pup.id}`}>
      <Card className="transition-colors hover:bg-muted/50">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-base">{pup.name}</CardTitle>
            <StatusBadge status={pup.status} />
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {pup.description}
          </p>
        </CardHeader>
        <CardContent className="flex items-center gap-5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Wrench className="size-3.5" />
            {pup.skill_count} skills
          </span>
          <span className="inline-flex items-center gap-1">
            <ShoppingCart className="size-3.5" />
            {pup.completed_order_count} completed
          </span>
          <RatingDisplay rating={pup.avg_rating} />
        </CardContent>
      </Card>
    </Link>
  );
}
