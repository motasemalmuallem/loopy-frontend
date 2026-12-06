import arrow from "../assets/arrow.svg";

export function WhyLoopyHeading({ title }) {
  return (
    <div className="relative mb-6 lg:mb-8">
      <img
        loading="lazy"
        src={arrow}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -end-4 -top-4 hidden h-auto w-32 lg:block xl:w-44"
      />
      <h2
        id="why-loopy-title"
        className="text-heading-lg font-extrabold text-foreground lg:text-heading-xl"
      >
        {title}
      </h2>
    </div>
  );
}
