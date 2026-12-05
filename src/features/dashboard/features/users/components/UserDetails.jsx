import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { DashboardOverlayHeader } from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsSection,
  DetailsField,
} from "@/features/dashboard/ui/details-section";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Package, ShoppingBag, Store, UserRound } from "lucide-react";
import { number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Dialog } from "../../../../../shared/components/ui/dialog";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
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
        header={
          <DashboardOverlayHeader
            title={fields["الاسم"]}
            description={
              <>
                تفاصيل الحساب · <bdi>{row.id}</bdi>
              </>
            }
            icon={UserRound}
          />
        }
      >
        {query.isPending && <LoadingIndicator label="جارٍ تحميل التفاصيل…" />}
        {query.isError && <p role="alert">{query.error.message}</p>}
        <DetailsSection title="بيانات الحساب" icon={UserRound}>
          <dl className="grid gap-2 rounded-xl bg-muted/35 p-3">
            {Object.entries({
              الهاتف: fields["الهاتف"],
              المدينة: fields["المدينة"],
              الدور: fields["الدور"],
              "البريد الإلكتروني": fields["البريد الإلكتروني"],
              "تاريخ الإنشاء": fields["تاريخ الإنشاء"],
              البائع: fields["البائع"],
            }).map(([label, value]) => (
              <DetailsField
                key={label}
                inline
                label={label}
                value={
                  label === "الدور" && value ? (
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
                    value
                  )
                }
              />
            ))}
          </dl>
        </DetailsSection>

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
      </DashboardDetailsSheet>
    </Dialog>
  );
}
