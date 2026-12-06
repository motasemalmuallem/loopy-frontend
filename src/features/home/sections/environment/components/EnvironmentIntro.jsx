import { Leaf } from "lucide-react";

export function EnvironmentIntro({ badge, title, description }) {
  return (
    <header className="grid min-w-0 justify-items-center gap-2 text-center sm:justify-items-start sm:text-start">
      <p className="inline-flex items-center gap-1.5 rounded-full bg-loopie-pink-100/55 px-4 py-1.5 text-label">
        <Leaf aria-hidden="true" className="size-4 text-primary" />
        {badge}
      </p>
      <h2
        id="environment-title"
        className="text-2xl leading-snug font-bold wrap-anywhere sm:text-3xl"
      >
        {title.map((line) => (
          <span
            className="block [&+&]:text-info"
            key={line}
          >
            {line}
          </span>
        ))}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </header>
  );
}
