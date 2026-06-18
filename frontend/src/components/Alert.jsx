import { AnimatePresence, motion } from "framer-motion";
import { IconAlertTriangle, IconCheckCircle, IconClose } from "./icons.jsx";

// Toast-style alert that slides in from the right and auto-stacks.
export default function Alert({ type = "error", message, onClose }) {
  const Icon = type === "success" ? IconCheckCircle : IconAlertTriangle;
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className={`alert alert-${type}`}
          initial={{ opacity: 0, x: 40, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 40, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          role="alert"
        >
          <span className="alert-icon">
            <Icon width={20} height={20} />
          </span>
          <span className="alert-msg">{message}</span>
          {onClose && (
            <button className="alert-close" onClick={onClose} aria-label="Dismiss">
              <IconClose width={16} height={16} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
