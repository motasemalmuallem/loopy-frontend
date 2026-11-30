import { motion } from "motion/react";
import { Link } from "react-router";
import { mockEnabled } from "@/features/dashboard/session";

export function HeroSection() {
  return (
    <section className="home-content">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <p>اختيارات مميزة للعائلات في كل مراحل النمو</p>
        <h1>أهلاً بك في لوبي</h1>
      </motion.div>
      <Link className="home-auth-link" to="/admin">
        لوحة الإدارة
      </Link>
      {mockEnabled && (
        <a className="home-auth-link" href="#rental-products-title">
          تصفّح منتجات الإيجار
        </a>
      )}
    </section>
  );
}
