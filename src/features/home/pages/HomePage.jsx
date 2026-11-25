import { motion } from "motion/react";

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-bold text-purple-600"
      >
        Welcome to Loopy
      </motion.h1>
    </main>
  );
}
