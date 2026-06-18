import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IconDashboard,
  IconBox,
  IconUsers,
  IconCart,
} from "./icons.jsx";

const links = [
  { to: "/", label: "Dashboard", end: true, Icon: IconDashboard },
  { to: "/products", label: "Products", Icon: IconBox },
  { to: "/customers", label: "Customers", Icon: IconUsers },
  { to: "/orders", label: "Orders", Icon: IconCart },
];

export default function Layout({ children }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <IconBox width={22} height={22} />
          </span>
          <span className="brand-text">
            <strong>Inventory</strong>
            <span>Order Management</span>
          </span>
        </div>

        <p className="nav-label">Menu</p>
        <nav>
          {links.map(({ to, label, end, Icon }) => (
            <NavLink key={to} to={to} end={end}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navActive"
                      className="nav-active-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="nav-icon">
                    <Icon width={19} height={19} />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main">{children}</main>
    </div>
  );
}
