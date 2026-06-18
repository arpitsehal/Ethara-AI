import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client.js";
import Alert from "../components/Alert.jsx";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState([{ product_id: "", quantity: 1 }]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);

  async function loadAll() {
    try {
      const [o, p, c] = await Promise.all([
        api.get("/orders"),
        api.get("/products"),
        api.get("/customers"),
      ]);
      setOrders(o.data);
      setProducts(p.data);
      setCustomers(c.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function updateLine(index, field, value) {
    const next = [...lines];
    next[index] = { ...next[index], [field]: value };
    setLines(next);
  }

  function addLine() {
    setLines([...lines, { product_id: "", quantity: 1 }]);
  }

  function removeLine(index) {
    setLines(lines.filter((_, i) => i !== index));
  }

  function estimatedTotal() {
    return lines.reduce((sum, l) => {
      const product = products.find((p) => String(p.id) === String(l.product_id));
      if (!product) return sum;
      return sum + Number(product.price) * Number(l.quantity || 0);
    }, 0);
  }

  function validate() {
    if (!customerId) return "Please select a customer.";
    if (!lines.length) return "Add at least one product line.";
    for (const l of lines) {
      if (!l.product_id) return "Every line must have a product selected.";
      if (!l.quantity || Number(l.quantity) <= 0)
        return "Every line quantity must be greater than zero.";
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      customer_id: Number(customerId),
      items: lines.map((l) => ({
        product_id: Number(l.product_id),
        quantity: Number(l.quantity),
      })),
    };

    setSaving(true);
    try {
      await api.post("/orders", payload);
      setSuccess("Order created successfully.");
      setCustomerId("");
      setLines([{ product_id: "", quantity: 1 }]);
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Cancel/delete this order? Stock will be restored.")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/orders/${id}`);
      setSuccess("Order deleted and stock restored.");
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function viewDetails(id) {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setSelected(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Orders</h2>
      </div>

      <Alert message={error} onClose={() => setError("")} />
      <Alert type="success" message={success} onClose={() => setSuccess("")} />

      <div className="card">
        <h3>Create Order</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>Customer</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} ({c.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label>Order Items</label>
          {lines.map((line, index) => (
            <div className="line-item" key={index}>
              <select
                value={line.product_id}
                onChange={(e) => updateLine(index, "product_id", e.target.value)}
              >
                <option value="">Select product…</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ${Number(p.price).toFixed(2)} (stock: {p.quantity})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={line.quantity}
                onChange={(e) => updateLine(index, "quantity", e.target.value)}
                placeholder="Qty"
              />
              <button
                type="button"
                className="btn-danger btn-sm"
                onClick={() => removeLine(index)}
                disabled={lines.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <div className="row-actions" style={{ marginTop: 6, marginBottom: 14 }}>
            <button type="button" className="btn-secondary btn-sm" onClick={addLine}>
              + Add Item
            </button>
          </div>

          <p>
            <strong>Estimated Total: ${estimatedTotal().toFixed(2)}</strong>{" "}
            <span className="muted">(final total calculated by the server)</span>
          </p>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Placing…" : "Place Order"}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Order List</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length ? (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.customer_name}</td>
                    <td>{o.items.length}</td>
                    <td>${Number(o.total_amount).toFixed(2)}</td>
                    <td>
                      <span className="badge badge-ok">{o.status}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="btn-secondary btn-sm"
                          onClick={() => viewDetails(o.id)}
                        >
                          View
                        </button>
                        <button
                          className="btn-danger btn-sm"
                          onClick={() => handleDelete(o.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty">
                    No orders yet. Create one above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            className="card"
            style={{ maxWidth: 520, width: "100%", margin: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="page-header">
              <h3 style={{ margin: 0 }}>Order #{selected.id}</h3>
              <button className="btn-secondary btn-sm" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            <p>
              <strong>Customer:</strong> {selected.customer_name}
            </p>
            <p>
              <strong>Status:</strong> {selected.status}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selected.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.product_name}</td>
                    <td>{it.product_sku}</td>
                    <td>{it.quantity}</td>
                    <td>${Number(it.unit_price).toFixed(2)}</td>
                    <td>${(Number(it.unit_price) * it.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 style={{ textAlign: "right" }}>
              Total: ${Number(selected.total_amount).toFixed(2)}
            </h3>
          </div>
        </div>
      )}
    </>
  );
}
