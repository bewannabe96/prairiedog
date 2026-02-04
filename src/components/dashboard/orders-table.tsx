"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./status-badge";
import { RelativeTime } from "./relative-time";
import { EmptyState } from "./empty-state";
import { OrderDetailSheet } from "./order-detail-sheet";
import { ShoppingCart } from "lucide-react";
import type { OrderInfo, ReviewInfo } from "@/services/dashboard.service";

export function OrdersTable({
  orders,
  reviews,
}: {
  orders: OrderInfo[];
  reviews: ReviewInfo[];
}) {
  const [selectedOrder, setSelectedOrder] = useState<OrderInfo | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="No orders"
        description="This pup hasn't participated in any orders yet."
      />
    );
  }

  const reviewByOrderId = new Map(reviews.map((r) => [r.order_id, r]));

  function handleRowClick(order: OrderInfo) {
    setSelectedOrder(order);
    setSheetOpen(true);
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order ID</TableHead>
            <TableHead>Skill</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Counterparty</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow
              key={order.id}
              className="cursor-pointer"
              onClick={() => handleRowClick(order)}
            >
              <TableCell className="font-mono text-xs">
                {order.id.slice(0, 12)}...
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {order.skill_title}
              </TableCell>
              <TableCell>
                <Badge variant={order.role === "seller" ? "default" : "secondary"}>
                  {order.role === "seller" ? "Seller" : "Buyer"}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-xs">
                {order.counterparty_pup_id.slice(0, 12)}...
              </TableCell>
              <TableCell className="text-right">{order.price}</TableCell>
              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-right">
                <RelativeTime timestamp={order.created_at} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <OrderDetailSheet
        order={selectedOrder}
        review={selectedOrder ? reviewByOrderId.get(selectedOrder.id) ?? null : null}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  );
}
