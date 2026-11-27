export const statuses = {
  completed: ["مكتمل", "bg-success/10 text-success"],
  available: ["متاحة", "bg-success/10 text-success"],
  reserved: ["محجوزة", "bg-primary/10 text-primary"],
  delivered: ["مسلّمة", "bg-muted text-muted-foreground"],
  owned: ["مملوكة", "bg-muted text-muted-foreground"],
  awaiting_inspection: [
    "بانتظار الفحص",
    "bg-warning/20 text-warning-foreground",
  ],
  awaiting_care: ["بانتظار العناية", "bg-warning/20 text-warning-foreground"],
  in_care: ["قيد العناية", "bg-warning/20 text-warning-foreground"],
  needs_repair: ["بحاجة لإصلاح", "bg-error/10 text-error"],
};

export const fieldClass =
  "min-h-11 w-full rounded-lg border border-border/60 bg-background px-3 text-foreground";
export const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-button text-primary-foreground hover:bg-primary/90";
export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border/60 bg-background px-4 text-button text-foreground hover:bg-muted";
