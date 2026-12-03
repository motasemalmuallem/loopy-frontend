import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useState } from "react";
import { Eye, Package, ShoppingBag, Store, UserRound } from "lucide-react";
import { number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Badge } from "../../../../../shared/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { useUser } from "../hooks/useUsers.js";

export function UserDetails({ row }) {
  const [open, setOpen] = useState(false);
  const query = useUser(row.id, open);
  const { fields, userProfile } = query.data ?? row;
  const admin = fields["الدور"] === "مسؤول";
  const worker = fields["الدور"] === "عامل توصيل";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <RowActionButton
          icon={Eye}
          label="عرض"
          aria-label={`عرض تفاصيل ${row.id}`}
        />
      </DialogTrigger>
      <DialogContent dir={getDashboardDirection()} className="max-w-2xl">
        <DialogHeader className="flex items-center gap-3 space-y-0 border-b pb-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <DialogTitle className="wrap-anywhere">
              {fields["الاسم"]}
            </DialogTitle>
            <DialogDescription>
              تفاصيل الحساب · <bdi>{row.id}</bdi>
            </DialogDescription>
          </div>
        </DialogHeader>

        {query.isPending && <LoadingIndicator label="جارٍ تحميل التفاصيل…" />}
        {query.isError && <p role="alert">{query.error.message}</p>}
        <section className="space-y-2">
          <h3 className="text-label">بيانات الحساب</h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-surface border bg-muted/40 p-4">
            {Object.entries({
              الهاتف: fields["الهاتف"],
              المدينة: fields["المدينة"],
              الدور: fields["الدور"],
              "البريد الإلكتروني": fields["البريد الإلكتروني"],
              "تاريخ الإنشاء": fields["تاريخ الإنشاء"],
              البائع: fields["البائع"],
            }).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-caption text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-medium wrap-anywhere">
                  {label === "الدور" ? (
                    <Badge
                      variant={
                        admin ? "secondary" : worker ? "warning" : "success"
                      }
                      className={
                        admin ? "bg-primary/10 text-primary" : undefined
                      }
                    >
                      {value}
                    </Badge>
                  ) : (
                    <bdi>{value}</bdi>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-5 space-y-2">
          <h3 className="text-label">نشاط الحساب</h3>
          <SummaryMetrics
            label="نشاط الحساب"
            items={[
              {
                label: "طلبات مؤكدة",
                value:
                  userProfile?.orders == null
                    ? "—"
                    : number(userProfile.orders),
                icon: ShoppingBag,
                tone: "primary",
              },
              {
                label: "قطع معروضة",
                value:
                  userProfile?.listings == null
                    ? "—"
                    : number(userProfile.listings),
                icon: Store,
                tone: "success",
              },
              {
                label: "اشتراكات",
                value:
                  userProfile?.subscriptions == null
                    ? "—"
                    : number(userProfile.subscriptions),
                icon: Package,
              },
            ]}
          />
        </section>
      </DialogContent>
    </Dialog>
  );
}
