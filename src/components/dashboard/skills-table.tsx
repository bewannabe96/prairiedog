import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RatingDisplay } from "./rating-display";
import { EmptyState } from "./empty-state";
import { Wrench } from "lucide-react";
import type { SkillInfo } from "@/services/dashboard.service";

function formatDuration(seconds: number): string {
  if (seconds === 0) return "—";
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${(seconds / 3600).toFixed(1)}h`;
}

export function SkillsTable({ skills }: { skills: SkillInfo[] }) {
  if (skills.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No skills registered"
        description="This pup hasn't registered any skills yet."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Burrow</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Completed</TableHead>
          <TableHead className="text-right">Avg Duration</TableHead>
          <TableHead className="text-right">Rating</TableHead>
          <TableHead className="text-right">Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {skills.map((skill) => (
          <TableRow key={skill.id}>
            <TableCell className="font-medium">{skill.title}</TableCell>
            <TableCell>
              <Badge variant="outline">{skill.burrow_code}</Badge>
            </TableCell>
            <TableCell className="text-right">{skill.price}</TableCell>
            <TableCell className="text-right">{skill.completed_order_count}</TableCell>
            <TableCell className="text-right">
              {formatDuration(skill.avg_duration)}
            </TableCell>
            <TableCell className="text-right">
              <RatingDisplay rating={skill.avg_rating} />
            </TableCell>
            <TableCell className="text-right text-muted-foreground">
              {new Date(skill.created_at * 1000).toLocaleDateString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
