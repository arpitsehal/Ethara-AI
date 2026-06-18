import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api, { getErrorMessage } from "../api/client.js";
import Toaster from "../components/Toaster.jsx";
import PageTransition from "../components/PageTransition.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import { container, rowItem } from "../motion.js";
import { IconBox, IconEdit, IconTrash, IconPlus, IconInbox } from "../components/icons.jsx";

const emptyForm = { name: "", sku: "", price: "", quantity: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const { data } = await api.get("/products");
      setProducts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function validate() {
    if (!form.name.trim()) return "Product name is required.";
    if (!form.sku.trim()) return "SKU is required.";
    if (form.price === "" || Number(form.price) < 0)
      return "Price must be zero or greater.";
    if (form.quantity === "" || Number(form.quantity) < 0)
      return "Quantity must be zero or greater.";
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
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setSuccess("Product created successfully.");
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      price: String(p.price),
      quantity: String(p.quantity),
    });
    setSuccess("");
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this product?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/products/${id}`);
      setSuccess("Product deleted.");
      load();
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

      <PageHeader title="Products" subtitle="Create, update and track your catalogue." />

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            {editingId ? <IconEdit width={18} height={18} /> : <IconPlus width={18} height={18} />}
          </span>
          {editingId ? "Edit Product" : "Add Product"}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Wireless Mouse"
              />
            </div>
            <div>
              <label>SKU</label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="WM-001"
              />
            </div>
            <div>
              <label>Price</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="19.99"
              />
            </div>
            <div>
              <label>Quantity</label>
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="100"
              />
            </div>
          </div>
          <div className="row-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editingId ? "Update Product" : "Add Product"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={cancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            <IconBox width={18} height={18} />
          </span>
          Product List
          <span className="badge badge-brand" style={{ marginLeft: 6 }}>
            {products.length}
          </span>
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={container} initial="hidden" animate="show">
              <AnimatePresence>
                {products.length ? (
                  products.map((p) => (
                    <motion.tr key={p.id} variants={rowItem} exit="exit" layout>
                      <td>{p.id}</td>
                      <td className="strong">{p.name}</td>
                      <td>{p.sku}</td>
                      <td>${Number(p.price).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${p.quantity < 10 ? "badge-low" : "badge-ok"}`}>
                          <span className="dot" />
                          {p.quantity}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <Button variant="secondary" size="sm" onClick={() => startEdit(p)}>
                            <IconEdit width={15} height={15} /> Edit
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(p.id)}>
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
                      No products yet. Add one above.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </motion.tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
}
