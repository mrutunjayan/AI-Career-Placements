export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const styles = {
    primary: "btn-primary",
    secondary: "btn-secondary"
  };

  return (
    <button
      className={`${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}