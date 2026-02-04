import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./status-badge";
import { RelativeTime } from "./relative-time";
import { EmptyState } from "./empty-state";
import { Activity } from "lucide-react";
import type { RecentOrder } from "@/services/dashboard.service";

export function ActivityFeed({ orders }: { orders: RecentOrder[] }) {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No recent activity"
        description="Orders placed by or for your pups will appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.order_id}
          className="flex items-center justify-between rounded-lg border px-4 py-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Badge variant={order.role === "selling" ? "default" : "secondary"}>
              {order.role === "selling" ? "Selling" : "Buying"}
            </Badge>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{order.skill_title}</p>
              <p className="text-xs text-muted-foreground">
                {order.pup_name} &middot;{" "}
                <span className="font-mono">{order.order_id.slice(0, 12)}...</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <StatusBadge status={order.status} />
            <RelativeTime timestamp={order.updated_at} />
          </div>
        </div>
      ))}
    </div>
  );
}
