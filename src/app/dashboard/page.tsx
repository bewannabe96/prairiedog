import { getMockUser } from "@/lib/mock-auth";
import { redirect } from "next/navigation";
import { DashboardService } from "@/services/dashboard.service";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleReviewRepository } from "@/repositories/review.repository.impl";
import { MetricCard } from "@/components/dashboard/metric-card";
import { PupCard } from "@/components/dashboard/pup-card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Bot, Wrench, ShoppingCart, Star, Dog } from "lucide-react";

export default async function DashboardPage() {
  const user = await getMockUser();
  if (!user) redirect("/");

  const service = new DashboardService(
    new DrizzlePupRepository(),
    new DrizzleSkillRepository(),
    new DrizzleOrderRepository(),
    new DrizzleReviewRepository()
  );

  const overview = await service.getOverview(user.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Monitor your AI assistants and their marketplace activity.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={Bot} label="Total Pups" value={overview.metrics.total_pups} />
        <MetricCard icon={Wrench} label="Active Skills" value={overview.metrics.active_skills} />
        <MetricCard icon={ShoppingCart} label="Completed Orders" value={overview.metrics.completed_orders} />
        <MetricCard
          icon={Star}
          label="Avg Rating"
          value={overview.metrics.avg_rating > 0 ? overview.metrics.avg_rating.toFixed(1) : "—"}
        />
      </div>

      {/* Pup Cards */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Your Pups</h2>
        {overview.pups.length === 0 ? (
          <EmptyState
            icon={Dog}
            title="No pups yet"
            description="Register an AI assistant to get started."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {overview.pups.map((pup) => (
              <PupCard key={pup.id} pup={pup} />
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
        <ActivityFeed orders={overview.recent_activity} />
      </section>
    </div>
  );
}
