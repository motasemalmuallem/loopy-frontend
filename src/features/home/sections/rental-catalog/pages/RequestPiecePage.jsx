import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router";
import jumpIcon from "@/assets/icons/jump.svg";
import { Footer } from "@/layouts/footer/Footer.jsx";
import { Navbar } from "@/layouts/navbar/Navbar.jsx";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";
import PieceRequestForm from "../components/PieceRequestForm.jsx";

const MotionLink = motion.create(Link);

export default function RequestPiecePage() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const content = (
    <PieceRequestForm
      onCancel={() => navigate("/")}
      onSubmitted={() => navigate("/")}
    />
  );

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="home-palette home-motion overflow-x-clip bg-linear-to-br from-loopie-blue-100/25 via-background to-background font-sans text-foreground"
      >
        <style>{`
          .request-piece-scope :is(input, textarea, select) {
            box-shadow: 0 2px 9px -2px rgb(15 23 42 / 0.06);
            transition: box-shadow 180ms ease, border-color 180ms ease, background-color 180ms ease;
          }
          .request-piece-scope :is(input, textarea, select):hover {
            box-shadow: 0 4px 13px -2px rgb(15 23 42 / 0.08);
          }
          .request-piece-scope :is(input, textarea, select):focus-visible {
            outline: 2px solid color-mix(in oklab, var(--ring, #3b82f6) 70%, transparent);
            outline-offset: 2px;
            box-shadow:
              0 0 0 3.5px color-mix(in oklab, var(--ring, #3b82f6) 16%, transparent),
              0 5px 14px -3px rgb(15 23 42 / 0.11);
          }
          .soft-request-section > section {
            border-color: color-mix(in oklab, var(--border) 75%, transparent);
            background-color: color-mix(in oklab, var(--background) 97%, transparent);
            box-shadow: 0 6px 24px -10px rgb(15 23 42 / 0.07);
          }
          .soft-request-section > section > header {
            border-bottom-color: color-mix(in oklab, var(--border) 65%, transparent);
            background: linear-gradient(
              to left,
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 22%, transparent),
              color-mix(in oklab, var(--background, #ffffff) 94%, transparent) 55%,
              color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 26%, transparent)
            );
          }
          .soft-request-section > section footer {
            border-top-color: color-mix(in oklab, var(--border) 65%, transparent);
            background: linear-gradient(
              to left,
              color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 14%, transparent),
              color-mix(in oklab, var(--background, #ffffff) 96%, transparent)
            );
          }
        `}</style>

        <SectionContainer
          as="div"
          className="request-piece-scope grid gap-5 pt-4 pb-0 sm:gap-6 sm:pt-6 sm:pb-0"
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <header className="space-y-1 text-center sm:text-start">
              <h1 className="text-heading-md font-extrabold text-foreground sm:text-heading-lg lg:text-heading-xl">
                قطعتك على بالنا
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                ما لقيت طلبك؟ خلّينا ندوّر عليه سوا.
              </p>
            </header>

            <MotionLink
              to="/"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 self-center rounded-full border border-primary/20 px-4 text-sm text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-[background-color,border-color,color,box-shadow] motion-safe:duration-200 motion-safe:ease-out sm:self-auto"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
              العودة للرئيسية
            </MotionLink>
          </motion.div>

          <div className="grid min-w-0 items-start gap-6 sm:gap-8 lg:grid-cols-12">
            <motion.aside
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              whileTap={{ scale: 0.992 }}
              transition={{
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="min-w-0 space-y-3 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/65 via-loopie-gold-100/40 to-loopie-pink-100/50 p-5 text-center shadow-surface transition-shadow duration-200 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/25 sm:space-y-4 sm:p-6 sm:text-start lg:col-span-5"
            >
              <img
                src={jumpIcon}
                alt="شخصية Loopie"
                className="mx-auto h-28 w-auto max-w-full object-contain transition-transform duration-300 ease-out hover:scale-[1.03] sm:h-36 lg:mx-0 lg:h-44"
              />
              <h2 className="text-heading-sm font-extrabold text-foreground sm:text-heading-md lg:text-heading-lg">
                ابعت الفكرة، وخلّي الباقي علينا.
              </h2>
              <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                صورة، رابط، أو رقم منتج؛ أي تفصيل بيساعدنا نلاقي القطعة المناسبة لصغيرك.
              </p>
              <ul className="mx-auto inline-block list-disc space-y-1.5 pr-5 text-start text-sm leading-7 text-muted-foreground sm:mx-0 sm:block sm:text-base">
                <li>حدّد المقاس والعمر المناسب.</li>
                <li>أضف الرابط أو رقم المنتج إن وجد.</li>
                <li>التوفّر والتقييم بيتأكدوا بعد المراجعة.</li>
              </ul>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.995 }}
              transition={{
                duration: 0.38,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="soft-request-section mb-0 w-full min-w-0 rounded-3xl transition-shadow duration-200 focus-within:shadow-xs lg:col-span-7"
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