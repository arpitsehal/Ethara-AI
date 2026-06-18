import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api, { getErrorMessage } from "../api/client.js";
import Toaster from "../components/Toaster.jsx";
import PageTransition from "../components/PageTransition.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { container, fadeUp, rowItem } from "../motion.js";
import {
  IconBox,
  IconUsers,
  IconCart,
  IconAlertTriangle,
  IconInbox,
} from "../components/icons.jsx";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/dashboard");
      setSummary(data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const cards = [
    { label: "Total Products", value: summary?.total_products ?? 0, Icon: IconBox },
    { label: "Total Customers", value: summary?.total_customers ?? 0, Icon: IconUsers },
    { label: "Total Orders", value: summary?.total_orders ?? 0, Icon: IconCart },
    {
      label: "Low Stock Products",
      value: summary?.low_stock_count ?? 0,
      Icon: IconAlertTriangle,
      warning: true,
    },
  ];

  return (
    <PageTransition>
      <Toaster error={error} onClearError={() => setError("")} />

      <PageHeader
        title="Dashboard"
        subtitle="An overview of your inventory and order activity."
      />

      {loading ? (
        <div className="stats-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="stat-card" key={i}>
              <div className="skeleton" style={{ height: 40, width: 40, borderRadius: 10, marginLeft: "auto" }} />
              <div className="skeleton" style={{ height: 36, width: "60%", marginTop: 18 }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <motion.div
            className="stats-grid"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {cards.map((c) => (
              <StatCard key={c.label} {...c} />
            ))}
          </motion.div>

          <motion.div className="card" variants={fadeUp} initial="hidden" animate="show">
            <h3 className="card-title">
              <span className="card-icon">
                <IconAlertTriangle width={18} height={18} />
              </span>
              Low Stock Products
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <motion.tbody variants={container} initial="hidden" animate="show">
                  {summary?.low_stock_products?.length ? (
                    summary.low_stock_products.map((p) => (
                      <motion.tr key={p.id} variants={rowItem}>
                        <td className="strong">{p.name}</td>
                        <td>{p.sku}</td>
                        <td>${Number(p.price).toFixed(2)}</td>
                        <td>
                          <span className="badge badge-low">
                            <span className="dot" />
                            {p.quantity}
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="empty">
                        <div className="empty-illustration">
                          <IconInbox width={26} height={26} />
                        </div>
                        All products are well stocked. 🎉
                      </td>
                    </tr>
                  )}
                </motion.tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </PageTransition>
  );
}
