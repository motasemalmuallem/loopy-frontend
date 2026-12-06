import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { Bell, ClipboardCheck, ClipboardList, Truck } from "lucide-react";
import {
  sectionTabsLabelClass,
  sectionTabsListClass,
  sectionTabsTriggerClass,
} from "@/features/dashboard/ui/section-tab-styles.js";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections";
import { QueryState } from "@/features/dashboard/components/Records";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { PageFrame } from "@/shared/components/ui/page-frame";
import { PageHeader } from "@/shared/components/ui/page-header";
import { SummaryMetrics } from "@/shared/components/ui/summary-metrics";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { DeliveryTasks } from "../../delivery-worker/components/AdminDelivery";
import { NotificationRecords } from "../components/NotificationRecords";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import {
  useMarkRead,
  useNotifications,
  useTasks,
} from "../hooks/useNotifications";

const stats = [
  ["unread", "إشعارات غير مقروءة", Bell, "info"],
  ["pending", "مهام معلّقة", ClipboardList, "warning"],
  ["completed", "مهام مكتملة", ClipboardCheck, "success"],
];
const tabs = [
  ["notifications", "الإشعارات", Bell],
  ["tasks", "المهام", ClipboardList],
  ...(!isMockMode ? [["delivery", "مهام التوصيل", Truck]] : []),
];

export default function NotificationsPage() {
  const notifications = useNotifications();
  const tasks = useTasks();
  const markRead = useMarkRead();
  const direction = getDashboardDirection();
  const completed = tasks.data?.filter((task) => task.completed).length;
  const values = notifications.data &&
    tasks.data && {
      unread: notifications.data.unreadCount,
      pending: tasks.data.length - completed,
      completed,
    };
  return (
    <PageFrame dir={direction}>
      <PageHeader title="الإشعارات والمهام" icon={Bell} divided />
      <DashboardPanel>
        <SummaryMetrics
          label="ملخص الإشعارات والمهام"
          items={stats.map(([key, label, icon, tone]) => ({
            label,
            icon,
            tone,
            value: values ? formatNumber(values[key]) : "—",
          }))}
        />
        <Tabs defaultValue="notifications" dir={direction}>
          <TabsList
            aria-label="الإشعارات والمهام"
            className={`${sectionTabsListClass} ${isMockMode ? "grid-cols-2" : "grid-cols-3"}`}
          >
            {tabs.map(([value, label, Icon]) => (
              <TabsTrigger
                key={value}
                value={value}
                className={sectionTabsTriggerClass}
              >
                <Icon aria-hidden="true" />
                <span className={sectionTabsLabelClass}>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="notifications" className="min-w-0 space-y-3 pt-3">
            <DashboardSectionHeading
              title="قائمة الإشعارات"
              description="راجع التنبيهات واقرأ الإشعارات الجديدة."
            />
            {notifications.data ? (
              <NotificationRecords
                records={notifications.data.rows}
                markRead={markRead}
              />
            ) : (
              <QueryState query={notifications} />
            )}
          </TabsContent>
          {!isMockMode && (
            <TabsContent value="delivery" className="min-w-0 pt-3">
              <DeliveryTasks dir={direction} />
            </TabsContent>
          )}
          <TabsContent value="tasks" className="min-w-0 space-y-3 pt-3">
            <DashboardSectionHeading
              title="قائمة المهام"
              description="تابع المهام المعلّقة والمكتملة."
            />
            {tasks.data ? (
              <NotificationRecords records={tasks.data} tasks />
            ) : (
              <QueryState query={tasks} />
            )}
          </TabsContent>
        </Tabs>
      </DashboardPanel>
    </PageFrame>
  );
}
