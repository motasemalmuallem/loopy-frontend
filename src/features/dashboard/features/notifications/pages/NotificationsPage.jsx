import { Bell, ClipboardCheck, ClipboardList } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/dashboard-sections";
import { QueryState } from "@/features/dashboard/components/Records";
import { ContentPanel } from "@/features/dashboard/ui/content-panel";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/features/dashboard/ui/tabs";
import { PageFrame } from "@/features/dashboard/ui/page-frame";
import { PageHeader } from "@/features/dashboard/ui/page-header";
import { SummaryMetrics } from "@/features/dashboard/ui/summary-metrics";
import { NotificationRecords } from "../components/NotificationRecords";
import {
  useMarkRead,
  useNotifications,
  useTasks,
} from "../hooks/use-notifications";

const stats = [
  ["unread", "إشعارات غير مقروءة", Bell],
  ["pending", "مهام معلّقة", ClipboardList],
  ["completed", "مهام مكتملة", ClipboardCheck],
];
const number = new Intl.NumberFormat("ar-SY");

export default function NotificationsPage() {
  const notifications = useNotifications();
  const tasks = useTasks();
  const markRead = useMarkRead();
  const direction = getDashboardDirection();
  const completed = tasks.data?.filter((task) => task.completed).length;
  const values = notifications.data &&
    tasks.data && {
      unread: notifications.data.filter((row) => !row.read).length,
      pending: tasks.data.length - completed,
      completed,
    };
  return (
    <PageFrame dir={direction}>
      <PageHeader title="الإشعارات والمهام" icon={Bell} divided />
      <ContentPanel>
        <SummaryMetrics
          label="ملخص الإشعارات والمهام"
          items={stats.map(([key, label, icon]) => ({
            label,
            icon,
            value: values ? number.format(values[key]) : "—",
          }))}
        />
        <Tabs defaultValue="notifications" dir={direction}>
          <TabsList aria-label="الإشعارات والمهام">
            <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
            <TabsTrigger value="tasks">المهام</TabsTrigger>
          </TabsList>
          <TabsContent value="notifications" className="min-w-0 pt-3">
            {notifications.data ? (
              <NotificationRecords
                records={notifications.data}
                markRead={markRead}
              />
            ) : (
              <QueryState query={notifications} />
            )}
          </TabsContent>
          <TabsContent value="tasks" className="min-w-0 pt-3">
            {tasks.data ? (
              <NotificationRecords records={tasks.data} tasks />
            ) : (
              <QueryState query={tasks} />
            )}
          </TabsContent>
        </Tabs>
      </ContentPanel>
    </PageFrame>
  );
}
