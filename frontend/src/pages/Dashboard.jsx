import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client.js";
import Alert from "../components/Alert.jsx";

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
    { label: "Total Products", value: summary?.total_products ?? 0 },
    { label: "Total Customers", value: summary?.total_customers ?? 0 },
    { label: "Total Orders", value: summary?.total_orders ?? 0 },
    { label: "Low Stock Products", value: summary?.low_stock_count ?? 0 },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      <Alert message={error} onClose={() => setError("")} />

      {loading ? (
        <p className="muted">Loading summary…</p>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map((c) => (
              <div className="stat-card" key={c.label}>
                <div className="label">{c.label}</div>
                <div className="value">{c.value}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Low Stock Products</h3>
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
                <tbody>
                  {summary?.low_stock_products?.length ? (
                    summary.low_stock_products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.sku}</td>
                        <td>${Number(p.price).toFixed(2)}</td>
                        <td>
                          <span className="badge badge-low">{p.quantity}</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="empty">
                        No low stock products. 🎉
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
