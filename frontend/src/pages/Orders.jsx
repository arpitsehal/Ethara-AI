import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api, { getErrorMessage } from "../api/client.js";
import Toaster from "../components/Toaster.jsx";
import PageTransition from "../components/PageTransition.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import Modal from "../components/Modal.jsx";
import { container, rowItem } from "../motion.js";
import {
  IconCart,
  IconPlus,
  IconTrash,
  IconEye,
  IconInbox,
} from "../components/icons.jsx";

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
    <PageTransition>
      <Toaster
        error={error}
        success={success}
        onClearError={() => setError("")}
        onClearSuccess={() => setSuccess("")}
      />

      <PageHeader title="Orders" subtitle="Place orders and review past activity." />

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            <IconPlus width={18} height={18} />
          </span>
          Create Order
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>Customer</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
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
          <motion.div variants={container} initial="hidden" animate="show">
            <AnimatePresence initial={false}>
              {lines.map((line, index) => (
                <motion.div
                  className="line-item"
                  key={index}
                  variants={rowItem}
                  exit="exit"
                  layout
                >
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
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeLine(index)}
                    disabled={lines.length === 1}
                  >
                    <IconTrash width={15} height={15} />
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="row-actions" style={{ marginTop: 6 }}>
            <Button type="button" variant="secondary" size="sm" onClick={addLine}>
              <IconPlus width={15} height={15} /> Add Item
            </Button>
          </div>

          <div className="total-bar">
            <span className="muted">
              Estimated total <span style={{ fontSize: 12 }}>(server calculates the final amount)</span>
            </span>
            <span className="total-value">${estimatedTotal().toFixed(2)}</span>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? "Placing…" : "Place Order"}
          </Button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            <IconCart width={18} height={18} />
          </span>
          Order List
          <span className="badge badge-brand" style={{ marginLeft: 6 }}>
            {orders.length}
          </span>
        </h3>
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
            <motion.tbody variants={container} initial="hidden" animate="show">
              <AnimatePresence>
                {orders.length ? (
                  orders.map((o) => (
                    <motion.tr key={o.id} variants={rowItem} exit="exit" layout>
                      <td>#{o.id}</td>
                      <td className="strong">{o.customer_name}</td>
                      <td>{o.items.length}</td>
                      <td className="strong">${Number(o.total_amount).toFixed(2)}</td>
                      <td>
                        <span className="badge badge-ok">
                          <span className="dot" />
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <Button variant="secondary" size="sm" onClick={() => viewDetails(o.id)}>
                            <IconEye width={15} height={15} /> View
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(o.id)}>
                            <IconTrash width={15} height={15} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty">
                      <div className="empty-illustration">
                        <IconInbox width={26} height={26} />
                      </div>
                      No orders yet. Create one above.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </motion.tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!selected}
        title={selected ? `Order #${selected.id}` : ""}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <p style={{ marginTop: 0 }}>
              <strong>Customer:</strong> {selected.customer_name}{" "}
              <span className="badge badge-ok" style={{ marginLeft: 8 }}>
                <span className="dot" />
                {selected.status}
              </span>
            </p>
            <div className="table-wrap">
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
                      <td className="strong">{it.product_name}</td>
                      <td>{it.product_sku}</td>
                      <td>{it.quantity}</td>
                      <td>${Number(it.unit_price).toFixed(2)}</td>
                      <td>${(Number(it.unit_price) * it.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="total-bar" style={{ marginBottom: 0 }}>
              <span className="muted">Order total</span>
              <span className="total-value">
                ${Number(selected.total_amount).toFixed(2)}
              </span>
            </div>
          </>
        )}
      </Modal>
    </PageTransition>
  );
}
