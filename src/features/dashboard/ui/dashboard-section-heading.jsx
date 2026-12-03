export function DashboardSectionHeading({ title, description }) {
  return (
    <div className="text-start">
      <h2 className="text-heading-md text-primary">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
