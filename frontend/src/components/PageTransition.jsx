import { motion } from "framer-motion";
import { pageVariants } from "../motion.js";

// Wraps page content so AnimatePresence in App can animate route changes.
export default function PageTransition({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}
