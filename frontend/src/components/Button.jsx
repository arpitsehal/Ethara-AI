import { motion } from "framer-motion";

// Motion-enabled button with a subtle press effect. `variant` maps to the
// CSS button classes; any extra className is appended.
export default function Button({
  variant = "primary",
  size,
  className = "",
  children,
  ...rest
}) {
  const classes = [
    `btn-${variant}`,
    size === "sm" ? "btn-sm" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.button
      className={classes}
      whileTap={{ scale: 0.96 }}
      whileHover={rest.disabled ? undefined : { y: -1 }}
      transition={{ duration: 0.15 }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
