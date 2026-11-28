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
