import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100 px-4 text-center">
      <h1 className="text-3xl font-bold text-gray-900">404 — Page not found</h1>
      <Link className="font-medium text-purple-700 underline" to="/">
        Back to home
      </Link>
    </main>
  );
}
