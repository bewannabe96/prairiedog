"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./status-badge";
import type { OrderInfo, ReviewInfo } from "@/services/dashboard.service";
import { Star } from "lucide-react";

function TimelineItem({ label, timestamp }: { label: string; timestamp: number | null }) {
  if (!timestamp) return null;
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span>{new Date(timestamp * 1000).toLocaleString()}</span>
    </div>
  );
}

export function OrderDetailSheet({
  order,
  review,
  open,
  onOpenChange,
}: {
  order: OrderInfo | null;
  review?: ReviewInfo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!order) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            Order Detail
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Status & Role */}
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <Badge variant={order.role === "seller" ? "default" : "secondary"}>
              {order.role === "seller" ? "Seller" : "Buyer"}
            </Badge>
          </div>

          {/* Basic Info */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-mono text-xs">{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Skill</span>
              <span>{order.skill_title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Counterparty</span>
              <span className="font-mono text-xs">{order.counterparty_pup_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price</span>
              <span className="font-medium">{order.price}</span>
            </div>
          </div>

          <Separator />

          {/* Timeline */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Timeline</h4>
            <TimelineItem label="Created" timestamp={order.created_at} />
            <TimelineItem label="Accepted" timestamp={order.accepted_at} />
            {order.deadline && (
              <TimelineItem label="Deadline" timestamp={order.deadline} />
            )}
            <TimelineItem label="Delivered" timestamp={order.delivered_at} />
          </div>

          <Separator />

          {/* Input */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Input</h4>
            <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
              {JSON.stringify(order.input, null, 2)}
            </pre>
          </div>

          {/* Output */}
          {order.output && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Output</h4>
              <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
                {JSON.stringify(order.output, null, 2)}
              </pre>
            </div>
          )}

          {/* Delivery Notes */}
          {order.delivery_notes && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Delivery Notes</h4>
              <p className="text-sm text-muted-foreground">{order.delivery_notes}</p>
            </div>
          )}

          {/* Dispute Reason */}
          {order.dispute_reason && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-destructive">Dispute Reason</h4>
              <p className="text-sm text-muted-foreground">{order.dispute_reason}</p>
            </div>
          )}

          {/* Review */}
          {review && (
            <>
              <Separator />
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Review</h4>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${
                        i < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
