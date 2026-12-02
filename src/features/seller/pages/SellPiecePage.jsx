import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router";
import clothesIcon from "@/assets/icons/clothes.svg";
import { CustomerSaleForm } from "@/features/dashboard/features/orders/components/CustomerSaleForm.jsx";
import { Footer } from "@/layouts/footer/Footer.jsx";
import { Navbar } from "@/layouts/navbar/Navbar.jsx";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";

const MotionLink = motion.create(Link);

export default function SellPiecePage() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const content = <CustomerSaleForm standalone onClose={() => navigate("/")} />;

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="home-palette home-motion overflow-x-clip bg-linear-to-br from-loopie-blue-100/25 via-background to-background font-sans text-foreground"
      >
        <style>{`
          .sell-piece-scope :is(button, a, [role="button"], label, input, textarea, select, img, h1, h2, p, li) {
            transition:
              transform 160ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 180ms ease,
              border-color 180ms ease,
              background-color 180ms ease,
              color 180ms ease;
          }
          .sell-piece-scope :is(button, a, [role="button"], label, input, textarea, select, img, h1, h2, p, li):active {
            transform: scale(0.985);
          }
          .sell-piece-scope :is(button, [role="button"]) {
            border-radius: 9999px;
            box-shadow: 0 2px 8px -2px rgb(15 23 42 / 0.08);
          }
          .sell-piece-scope :is(button, [role="button"]):hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px -2px rgb(15 23 42 / 0.12);
          }
          .sell-piece-scope :is(button, [role="button"]):active {
            transform: translateY(0) scale(0.975);
          }
          .sell-piece-scope :is(button[type="submit"], .btn-primary, [data-variant="primary"]) {
            background: linear-gradient(
              135deg,
              color-mix(in oklab, var(--primary, #2563eb) 92%, var(--loopie-blue-100, #dbeafe) 8%),
              color-mix(in oklab, var(--primary, #2563eb) 84%, var(--loopie-pink-100, #fce7f3) 16%)
            );
            color: var(--primary-foreground, #ffffff);
            border-color: transparent;
          }
          .sell-piece-scope :is(button[type="button"], button:not([type="submit"])) {
            background-color: var(--background, #ffffff);
            color: var(--foreground, #0f172a);
            border: 1px solid color-mix(in oklab, var(--border, #e2e8f0) 80%, transparent);
            box-shadow: 0 1px 4px rgb(15 23 42 / 0.05);
          }
          .sell-piece-scope :is(button[type="button"], button:not([type="submit"])):hover {
            background-color: color-mix(in oklab, var(--muted, #f1f5f9) 65%, var(--background, #ffffff) 35%);
            color: var(--foreground, #0f172a);
            border-color: color-mix(in oklab, var(--border, #e2e8f0) 95%, transparent);
          }
          .sell-piece-scope :is(input, textarea, select) {
            box-shadow: 0 2px 9px -2px rgb(15 23 42 / 0.06);
          }
          .sell-piece-scope :is(input, textarea, select):hover {
            box-shadow: 0 4px 13px -2px rgb(15 23 42 / 0.08);
          }
          .sell-piece-scope :is(button, a, [role="button"], input, textarea, select):focus-visible {
            outline: 2px solid color-mix(in oklab, var(--ring, #3b82f6) 70%, transparent);
            outline-offset: 2px;
            box-shadow:
              0 0 0 3.5px color-mix(in oklab, var(--ring, #3b82f6) 16%, transparent),
              0 5px 14px -3px rgb(15 23 42 / 0.11);
          }
          .soft-sell-section :is(section, [data-slot="card"], > div:first-child) {
            border-radius: 1.5rem;
            border-color: color-mix(in oklab, var(--border, #e2e8f0) 75%, transparent);
            background-color: color-mix(in oklab, var(--background, #ffffff) 97%, transparent);
            box-shadow: 0 6px 24px -10px rgb(15 23 42 / 0.07);
          }
          .soft-sell-section :is(section > header, [data-slot="card-header"]) {
            border-bottom-color: color-mix(in oklab, var(--border, #e2e8f0) 65%, transparent);
            background: linear-gradient(
              to left,
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 22%, transparent),
              color-mix(in oklab, var(--background, #ffffff) 94%, transparent) 55%,
              color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 26%, transparent)
            );
          }
          .soft-sell-section :is(section footer, [data-slot="card-footer"]) {
            border-top-color: color-mix(in oklab, var(--border, #e2e8f0) 65%, transparent);
            background: linear-gradient(
              to left,
              color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 14%, transparent),
              color-mix(in oklab, var(--background, #ffffff) 96%, transparent)
            );
          }
        `}</style>

        <SectionContainer
          as="div"
          className="sell-piece-scope grid gap-5 pt-4 pb-0 sm:gap-6 sm:pt-6 sm:pb-0"
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <header className="space-y-1 text-center sm:text-start">
              <h1 className="text-heading-md font-extrabold text-foreground sm:text-heading-lg lg:text-heading-xl">
                اعرض قطعتك
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                صغرت على صغيرك؟ يمكن تكون بداية حكاية حلوة لغيره.
              </p>
            </header>

            <MotionLink
              to="/"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 self-center rounded-full border border-primary/20 bg-background/85 px-4 text-sm text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-[background-color,border-color,color,box-shadow] motion-safe:duration-200 motion-safe:ease-out sm:self-auto"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
              العودة للرئيسية
            </MotionLink>
          </motion.div>

          <div className="grid min-w-0 items-start gap-6 sm:gap-8 lg:grid-cols-12">
            <motion.aside
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.992 }}
              transition={{
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="min-w-0 space-y-3 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/65 via-loopie-gold-100/40 to-loopie-pink-100/50 p-5 text-center shadow-surface transition-shadow duration-200 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/25 sm:space-y-4 sm:p-6 sm:text-start lg:col-span-5"
            >
              <img
                src={clothesIcon}
                alt="شخصية Loopie"
                className="mx-auto h-28 w-auto max-w-full object-contain transition-transform duration-300 ease-out hover:scale-[1.03] sm:h-36 lg:mx-0 lg:h-44"
              />
              <h2 className="text-heading-sm font-extrabold text-foreground sm:text-heading-md lg:text-heading-lg">
                من قطعة قديمة… لفرحة جديدة.
              </h2>
              <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                ورجينا القطعة واحكيلنا عن حالتها. بعد المراجعة، منقدّم تقييم بالنقاط لتستخدمها بقطع تانية.
              </p>
              <ul className="mx-auto inline-block list-disc space-y-1.5 pr-5 text-start text-sm leading-7 text-muted-foreground sm:mx-0 sm:block sm:text-base">
                <li>صوّر القطعة بإضاءة واضحة.</li>
                <li>اذكر أي ملاحظات أو عيوب بصراحة.</li>
                <li>التوفّر والتقييم بيتأكدوا بعد المراجعة.</li>
              </ul>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.995 }}
              transition={{
                duration: 0.38,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="soft-sell-section mb-0 w-full min-w-0 rounded-3xl transition-shadow duration-200 focus-within:shadow-xs lg:col-span-7"
            >
              {content}
            </motion.div>
          </div>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}