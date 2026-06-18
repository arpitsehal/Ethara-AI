import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api, { getErrorMessage } from "../api/client.js";
import Toaster from "../components/Toaster.jsx";
import PageTransition from "../components/PageTransition.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import { container, rowItem } from "../motion.js";
import { IconUsers, IconPlus, IconTrash, IconInbox } from "../components/icons.jsx";

const emptyForm = { full_name: "", email: "", phone: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const { data } = await api.get("/customers");
      setCustomers(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function validate() {
    if (!form.full_name.trim()) return "Full name is required.";
    if (!form.email.trim()) return "Email is required.";
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailOk) return "Please enter a valid email address.";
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

    setSaving(true);
    try {
      await api.post("/customers", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      });
      setSuccess("Customer created successfully.");
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this customer?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/customers/${id}`);
      setSuccess("Customer deleted.");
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

      <PageHeader title="Customers" subtitle="Manage the people who place orders." />

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            <IconPlus width={18} height={18} />
          </span>
          Add Customer
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>Full Name</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <label>Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 555 123 4567"
              />
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Add Customer"}
          </Button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">
          <span className="card-icon">
            <IconUsers width={18} height={18} />
          </span>
          Customer List
          <span className="badge badge-brand" style={{ marginLeft: 6 }}>
            {customers.length}
          </span>
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={container} initial="hidden" animate="show">
              <AnimatePresence>
                {customers.length ? (
                  customers.map((c) => (
                    <motion.tr key={c.id} variants={rowItem} exit="exit" layout>
                      <td>{c.id}</td>
                      <td className="strong">{c.full_name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || <span className="muted">—</span>}</td>
                      <td>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(c.id)}>
                          <IconTrash width={15} height={15} />
                        </Button>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty">
                      <div className="empty-illustration">
                        <IconInbox width={26} height={26} />
                      </div>
                      No customers yet. Add one above.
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
