"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SkillsTable } from "./skills-table";
import { OrdersTable } from "./orders-table";
import { ReviewList } from "./review-list";
import type { SkillInfo, OrderInfo, ReviewInfo } from "@/services/dashboard.service";

export function PupDetailTabs({
  skills,
  orders,
  reviews,
}: {
  skills: SkillInfo[];
  orders: OrderInfo[];
  reviews: ReviewInfo[];
}) {
  return (
    <Tabs defaultValue="skills">
      <TabsList>
        <TabsTrigger value="skills">Skills ({skills.length})</TabsTrigger>
        <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
        <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="skills" className="mt-4">
        <SkillsTable skills={skills} />
      </TabsContent>

      <TabsContent value="orders" className="mt-4">
        <OrdersTable orders={orders} reviews={reviews} />
      </TabsContent>

      <TabsContent value="reviews" className="mt-4">
        <ReviewList reviews={reviews} />
      </TabsContent>
    </Tabs>
  );
}
