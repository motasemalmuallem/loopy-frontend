import { SidebarTrigger } from "@/features/dashboard/ui/sidebar";

export function SiteHeader({ title }) {
  return (
    <header className="flex min-h-14 flex-wrap items-center gap-3 border-b bg-card px-4 py-2 sm:px-6">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:rounded-md focus:bg-card focus:p-2"
      >
        تخطّي إلى محتوى لوحة الإدارة
      </a>
      <SidebarTrigger className="order-last size-11" />
      <span
        className="min-w-0 flex-1 text-label text-muted-foreground"
        lang="ar"
      >
        {title}
      </span>
      <a
        href="https://github.com/shadcn-ui/ui/tree/main/apps/v4/app/(examples)/dashboard"
        rel="noopener noreferrer"
        target="_blank"
        className="inline-flex min-h-11 items-center rounded-md px-2 text-caption text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        Template source
      </a>
    </header>
  );
}
