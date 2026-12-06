import { ChevronLeft, Home, Shirt, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router";
import { paths } from "@/app/router/paths";
import { SectionContainer } from "@/shared/components/SectionContainer";
import cleanMascot from "@/assets/icons/clean.svg";

export function CatalogHero({
  title = "منتجاتنا",
  description = "تشكيلة متنوعة من ملابس الأطفال للبيع والإيجار.",
  icon: Icon = Shirt,
  mascot = cleanMascot,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <header className="relative isolate overflow-hidden bg-linear-to-l from-background via-loopie-pink-100/20 to-loopie-blue-100/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/5 rounded-t-[55%_80%] bg-linear-to-l from-loopie-gold-100/20 via-background/40 to-loopie-pink-100/35"
      />
      <SectionContainer
        as="div"
        className="grid items-center gap-6 py-8 sm:grid-cols-2 sm:py-10 lg:py-12"
      >
        <div>
          <nav
            aria-label="مسار الصفحة"
            className="mb-4 flex items-center gap-2 text-sm font-bold text-primary"
          >
            <Link
              to={paths.home}
              className="inline-flex items-center gap-2 rounded-sm hover:underline"
            >
              <Home aria-hidden="true" className="size-4" />
              الرئيسية
            </Link>
            <ChevronLeft aria-hidden="true" className="size-4" />
            <span aria-current="page" className="text-foreground">
              {title}
            </span>
          </nav>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-7xl">
            {title}
          </h1>
          <p className="mt-3 text-body lg:text-lg">{description}</p>
        </div>
        <motion.div
          aria-hidden="true"
          initial={reduceMotion ? false : { opacity: 0.65, y: 14 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
          className="relative hidden min-h-36 items-center justify-center sm:flex lg:min-h-44"
        >
          <div className="absolute inset-x-6 top-1/2 -rotate-6 rounded-full border-t-2 border-dashed border-loopie-blue-400/65" />
          {Icon && (
            <Icon className="absolute end-6 top-1/3 size-10 -rotate-12 text-foreground lg:size-12" />
          )}
          <Sparkles className="absolute end-1/3 top-2 size-7 rotate-12 text-primary" />
          <img
            loading="lazy"
            src={mascot}
            alt=""
            className="relative ms-auto me-1/5 size-28 object-contain lg:size-36"
          />
        </motion.div>
      </SectionContainer>
    </header>
  );
}
