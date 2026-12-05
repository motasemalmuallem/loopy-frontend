import arrow from "../assets/arrow.svg";
import backdrop from "../assets/section-top-rect.svg";

export function WhyLoopyHeading({ title }) {
  return (
    <div className="relative isolate flex min-h-28 items-start justify-start lg:min-h-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 -z-10 w-3/4 bg-loopie-pink-100/50 mask-top-right mask-size-[100%_100%] mask-no-repeat lg:w-3/5"
        style={{ maskImage: `url("${backdrop}")` }}
      />
      <img
        loading="lazy"
        src={arrow}
        alt=""
        aria-hidden="true"
        className="pointer-events-none end-2 -z-10 hidden w-16 lg:block lg:absolute lg:end-0 lg:top-1 lg:w-44"
      />
      <h2
        id="why-loopy-title"
        className="px-8 pt-5 text-heading-lg lg:px-16 lg:text-4xl"
      >
        {title}
      </h2>
    </div>
  );
}
