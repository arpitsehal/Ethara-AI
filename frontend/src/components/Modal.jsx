import { AnimatePresence, motion } from "framer-motion";
import { modalVariants } from "../motion.js";
import { IconClose } from "./icons.jsx";

// Animated, dismissible modal with a blurred backdrop.
export default function Modal({ open, title, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
          >
            <div className="page-header" style={{ marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{title}</h3>
              <button className="btn-ghost" onClick={onClose} aria-label="Close">
                <IconClose width={18} height={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
