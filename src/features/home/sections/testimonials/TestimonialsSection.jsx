import { Star } from "lucide-react";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { testimonials } from "./data/testimonials";

const stars = [1, 2, 3, 4, 5];

export function TestimonialsSection() {
  return (
    <section
      dir="rtl"
      aria-labelledby="testimonials-title"
      className="relative isolate home-section-spacing py-20"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 -z-10 size-full fill-loopie-soft-blue"
      >
        <path d="M0 35 C55 5 88 53 155 40 S220 12 275 27 S365 58 430 36 S535 15 600 30 S690 49 755 31 S850 17 910 33 S980 55 1035 35 S1140 8 1200 34 V294 C1140 315 1090 282 1030 292 S940 314 880 296 S785 277 720 296 S630 316 565 296 S470 275 405 291 S320 309 255 294 S170 283 110 299 S42 311 0 294 Z" />
      </svg>
      <SectionContainer as="div">
        <div className="text-center">
          <h2
            id="testimonials-title"
            className="text-2xl font-extrabold sm:text-4xl"
          >
            فانزات لوبّي
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            تجارب حقيقية من أهالي انضموا لحلقتنا وكبروا معنا!
          </p>
        </div>

        <div
          role="region"
          aria-label="تجارب أهالي لوبّي"
          tabIndex={0}
          className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 home-testimonials-scroll sm:gap-4 lg:grid lg:grid-cols-3 lg:gap-6"
        >
          {testimonials.map(({ avatar, title, quote }) => (
            <figure
              key={title}
              className="w-11/12 shrink-0 snap-start rounded-2xl border border-loopie-blue-200 bg-background p-4 sm:w-2/5 sm:p-5 lg:w-auto"
            >
              <figcaption className="flex items-center gap-3">
                <img
                  src={avatar}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  className="size-11 shrink-0 rounded-full bg-loopie-pink-100/55 object-contain"
                />
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <span
                    aria-hidden="true"
                    className="mt-1 flex gap-1 text-loopie-gold-400"
                  >
                    {stars.map((star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className="size-3 fill-current"
                      />
                    ))}
                  </span>
                </div>
              </figcaption>
              <blockquote className="mt-3 text-sm leading-relaxed text-foreground">
                {quote}
              </blockquote>
            </figure>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
