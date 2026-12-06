import badgeShape from "@/features/home/sections/environment/assets/rectangle.svg";

export function EnvironmentIntro({ badge, title, description }) {
  return (
    <header className="grid justify-items-center gap-4 lg:justify-items-start lg:text-start">
      <p className="relative isolate rounded-full px-5 py-3 text-label lg:self-start justify-self-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-loopie-pink-100/70 mask-size-[100%_100%] mask-no-repeat"
          style={{ maskImage: `url("${badgeShape}")` }}
        />
        {badge}
      </p>
      <h2
        id="environment-title"
        className="text-3xl leading-tight font-bold wrap-anywhere sm:text-4xl lg:text-5xl"
      >
        {title.map((line) => (
          <span className="block [&+&]:text-primary" key={line}>
            {line}
          </span>
        ))}
      </h2>
      <p className="max-w-md text-body lg:text-lg">{description}</p>
    </header>
  );
}
