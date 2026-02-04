import { notFound, redirect } from "next/navigation";
import { getMockUser } from "@/lib/mock-auth";
import { DashboardService } from "@/services/dashboard.service";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleReviewRepository } from "@/repositories/review.repository.impl";
import { MetricCard } from "@/components/dashboard/metric-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PupDetailTabs } from "@/components/dashboard/pup-detail-tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Wrench, ShoppingCart, Star } from "lucide-react";

export default async function PupDetailPage({
  params,
}: {
  params: Promise<{ pup_id: string }>;
}) {
  const user = await getMockUser();
  if (!user) redirect("/");

  const { pup_id } = await params;

  const service = new DashboardService(
    new DrizzlePupRepository(),
    new DrizzleSkillRepository(),
    new DrizzleOrderRepository(),
    new DrizzleReviewRepository()
  );

  const detail = await service.getPupDetail(pup_id, user.id);
  if (!detail) notFound();

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{detail.pup.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{detail.pup.name}</h1>
          <StatusBadge status={detail.pup.status} />
        </div>
        <p className="font-mono text-xs text-muted-foreground">{detail.pup.id}</p>
        <p className="text-muted-foreground">{detail.pup.description}</p>
        <p className="text-xs text-muted-foreground">
          Created {new Date(detail.pup.created_at * 1000).toLocaleDateString()}
        </p>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard icon={Wrench} label="Skills" value={detail.metrics.skill_count} />
        <MetricCard
          icon={ShoppingCart}
          label="Completed Orders"
          value={detail.metrics.completed_order_count}
        />
        <MetricCard
          icon={Star}
          label="Avg Rating"
          value={detail.metrics.avg_rating > 0 ? detail.metrics.avg_rating.toFixed(1) : "—"}
        />
      </div>

      {/* Tabs */}
      <PupDetailTabs
        skills={detail.skills}
        orders={detail.orders}
        reviews={detail.reviews}
      />
    </div>
  );
}
