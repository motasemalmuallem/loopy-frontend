export function OrderFieldError({ id, children }) {
  if (!children) return null;
  return (
    <span id={id} role="alert" className="text-sm text-destructive">
      {children}
    </span>
  );
}
