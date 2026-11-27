import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center text-foreground">
      <h1 className="text-3xl font-bold">404 — الصفحة غير موجودة</h1>
      <Link className="font-medium text-primary underline" to="/">
        العودة إلى الرئيسية
      </Link>
    </main>
  );
}
