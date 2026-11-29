import rest from "@/assets/icons/rest.svg";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { exampleTestimonials } from "./data/testimonials";

export function TestimonialsSection() {
  return (
    <section
      dir="rtl"
      aria-labelledby="testimonials-title"
      className="relative mt-16 rounded-t-[50%_2rem] bg-loopie-blue-100/30 pb-12 pt-16 sm:pb-16 sm:pt-20"
    >
      <SectionContainer as="div" className="relative">
        <img
          src={rest}
          alt=""
          loading="lazy"
          className="absolute end-auto start-4 top-[-7rem] w-20 sm:top-[-8rem] sm:w-28"
        />
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-primary before:h-px before:w-5 before:bg-current">
            أهل لوبي
          </p>
          <h2
            id="testimonials-title"
            className="mt-4 text-3xl font-extrabold sm:text-4xl"
          >
            شو عم يحكوا عنّا؟
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            نماذج توضيحية لشكل التقييمات، وليست آراء عملاء حقيقيين.
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {exampleTestimonials.map(({ initial, title, quote }) => (
            <figure
              key={title}
              className="flex flex-col rounded-3xl border border-primary/20 bg-white p-6 lg:p-8"
            >
              <span
                aria-hidden="true"
                className="text-4xl leading-none font-extrabold text-loopie-blue-400"
              >
                ”
              </span>
              <blockquote className="my-6 flex-1 text-base leading-loose lg:text-lg">
                {quote}
              </blockquote>
              <span
                role="img"
                aria-label="تقييم توضيحي خمس نجوم"
                className="text-lg tracking-wider text-loopie-gold-400"
              >
                ★★★★★
              </span>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-primary/15 pt-4">
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-warning/20 text-sm text-foreground"
                >
                  {initial}
                </span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="text-xs text-muted-foreground">تقييم توضيحي</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
