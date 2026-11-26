import { motion } from "motion/react";
import { Link } from "react-router";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-100">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-bold text-purple-600"
      >
        Welcome to Loopy
      </motion.h1>
      <Link
        to="/dashboard"
        className="rounded-md bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700"
      >
        Open dashboard
      </Link>
    </main>
  );
}
