import { motion } from "framer-motion";
import { fadeUp } from "../motion.js";
import { useCountUp } from "../hooks/useCountUp.js";

// Animated stat tile: rises into place, number counts up, icon chip.
export default function StatCard({ label, value, Icon, warning = false }) {
  const display = useCountUp(value);
  return (
    <motion.div
      className="stat-card"
      variants={fadeUp}
      whileHover={{ y: -4, boxShadow: "var(--shadow-lg)" }}
      transition={{ duration: 0.2 }}
    >
      <div className="stat-top">
        <span className="label">{label}</span>
        <span className={`stat-icon${warning ? " is-warning" : ""}`}>
          {Icon && <Icon width={20} height={20} />}
        </span>
      </div>
      <div className="value">{display}</div>
    </motion.div>
  );
}
