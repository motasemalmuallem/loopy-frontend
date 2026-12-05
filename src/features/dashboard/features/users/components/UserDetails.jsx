import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import {
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsSection,
  DetailsField,
} from "@/features/dashboard/ui/details-section";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Activity, Package, ShoppingBag, Store, UserRound } from "lucide-react";
import { number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Dialog } from "../../../../../shared/components/ui/dialog";
import { Button } from "../../../../../shared/components/ui/button";
import { useUser } from "../hooks/useUsers.js";

export function UserDetails({ row, open, onOpenChange, onCloseAutoFocus }) {
  const query = useUser(row.id, open);
  const { fields, userProfile } = query.data ?? row;
  const admin = fields["الدور"] === "مسؤول";
  const worker = fields["الدور"] === "عامل توصيل";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DashboardDetailsSheet
        dir={getDashboardDirection()}
        onCloseAutoFocus={onCloseAutoFocus}
        footer={<DashboardOverlayWave />}
        header={
          <DashboardOverlayHeader
            title={fields["الاسم"]}
            description="تفاصيل الحساب"
            icon={UserRound}
            illustration={<DashboardLoopieIllustration />}
            status={
              fields["الدور"] &&
              fields["الدور"] !== "—" && (
                <Badge
                  variant={admin ? "secondary" : worker ? "warning" : "success"}
                >
                  {fields["الدور"]}
                </Badge>
              )
            }
          />
        }
      >
        {query.isPending && <LoadingIndicator label="جارٍ تحميل التفاصيل…" />}
        {query.isError && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle p-3">
            <p role="alert" className="text-sm text-error">
              {query.error.message}
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => query.refetch()}
            >
              إعادة المحاولة
            </Button>
          </div>
        )}
        <DetailsSection title="بيانات الحساب" icon={UserRound}>
          <dl className="divide-y divide-border-subtle rounded-xl bg-muted/35 px-3">
            {Object.entries({
              "معرّف الحساب": <bdi dir="ltr">{row.id}</bdi>,
              الهاتف: fields["الهاتف"],
              المدينة: fields["المدينة"],
              "البريد الإلكتروني": fields["البريد الإلكتروني"],
              "تاريخ الإنشاء": fields["تاريخ الإنشاء"],
              البائع: fields["البائع"],
            }).map(([label, value]) => (
              <DetailsField
                key={label}
                inline
                className="py-2"
                label={label}
                value={
                  ["الهاتف", "البريد الإلكتروني"].includes(label) &&
                  value &&
                  value !== "—" ? (
                    <bdi dir="ltr">{value}</bdi>
                  ) : (
                    value
                  )
                }
              />
            ))}
          </dl>
        </DetailsSection>

        <DetailsSection title="نشاط الحساب" icon={Activity} tone="pastel">
          <dl className="grid gap-2 rounded-xl bg-card p-3 sm:grid-cols-3">
            {[
              ["طلبات مؤكدة", userProfile?.orders, ShoppingBag],
              ["قطع معروضة", userProfile?.listings, Store],
              ["اشتراكات", userProfile?.subscriptions, Package],
            ].map(([label, count, icon]) => (
              <DetailsField
                key={label}
                label={label}
                icon={icon}
                value={count == null ? null : number(count)}
                className="text-center"
              />
            ))}
          </dl>
        </DetailsSection>
      </DashboardDetailsSheet>
    </Dialog>
  );
}
