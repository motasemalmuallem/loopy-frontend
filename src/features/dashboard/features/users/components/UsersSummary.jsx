import { ShieldCheck, Store, Users } from "lucide-react";
import { number } from "@/features/dashboard/api/admin-api";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";

export function UsersSummary({ summary }) {
  return (
    <SummaryMetrics
      label="ملخّص الحسابات"
      items={[
        {
          label: "إجمالي الحسابات",
          value: number(summary.accounts),
          icon: Users,
          tone: "primary",
        },
        {
          label: "حسابات الإدارة",
          value: number(summary.admins),
          icon: ShieldCheck,
        },
        {
          label: "حسابات باعت قطعاً",
          value: number(summary.sellers),
          icon: Store,
          tone: "success",
        },
      ]}
    />
  );
}
