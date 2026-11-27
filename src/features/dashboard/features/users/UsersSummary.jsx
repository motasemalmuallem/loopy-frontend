import { ShieldCheck, Store, Users } from "lucide-react";
import { number } from "../../admin/admin-api";
import { SummaryMetrics } from "../../ui/summary-metrics";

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
          label: "حسابات لديها ملف بائع",
          value: number(summary.sellers),
          icon: Store,
          tone: "success",
        },
      ]}
    />
  );
}
