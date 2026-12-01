export function SectionContainer({
  as: Tag = "section",
  className = "",
  ...props
}) {
  return (
    <Tag
      className={`section-container ${className}`}
      {...props}
    />
  );
}
