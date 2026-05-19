"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Modal, money } from "@/components/ui";

const EMPTY = {
  title: "", slug: "", category: "", price: "", salePrice: "", inventory: "",
  sku: "", description: "", ingredients: "", benefits: "", imagesText: "",
  featured: false, status: "active"
};

export default function Products() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  function load() {
    setLoading(true);
    api.products().then((r) => {
      setList((r.dist && r.dist.products) || []);
      setLoading(false);
    });
  }
  useEffect(load, []);

  function openNew() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }
  function openEdit(p) {
    setEditing(p.id);
    setForm({
      title: p.title, slug: p.slug, category: p.category,
      price: p.price, salePrice: p.salePrice, inventory: p.inventory,
      sku: p.sku, description: p.description, ingredients: p.ingredients,
      benefits: p.benefits || "",
      imagesText: (p.images || []).join("\n"),
      featured: p.featured, status: p.status
    });
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setMsg("");
    const payload = {
      title: form.title, slug: form.slug, category: form.category,
      price: Number(form.price) || 0, salePrice: Number(form.salePrice) || 0,
      inventory: Number(form.inventory) || 0, sku: form.sku,
      description: form.description, ingredients: form.ingredients,
      benefits: form.benefits,
      images: form.imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
      featured: !!form.featured, status: form.status
    };
    const r = editing
      ? await api.productUpdate({ id: editing, ...payload })
      : await api.productCreate(payload);
    setSaving(false);
    if (r.statusCode === "200") {
      setOpen(false);
      load();
    } else setMsg(r.statusMessage || "Save failed");
  }

  async function del(p) {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    const r = await api.productDelete(p.id);
    if (r.statusCode === "200") load();
    else alert(r.statusMessage || "Delete failed");
  }

  const view = list.filter(
    (p) =>
      !q ||
      (p.title + " " + p.category + " " + p.sku)
        .toLowerCase()
        .includes(q.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-4">
        <h1 className="text-2xl font-extrabold">Products</h1>
        <button onClick={openNew} className="btn">
          + Add product
        </button>
      </div>

      <div className="card">
        <div className="p-3 border-b border-edge">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            className="max-w-xs !py-2 !text-sm"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className="th">Product</th>
                <th className="th">Category</th>
                <th className="th">Price</th>
                <th className="th">Stock</th>
                <th className="th">Status</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="td text-soft" colSpan={6}>
                    Loading…
                  </td>
                </tr>
              ) : (
                view.map((p) => (
                  <tr key={p.id} className="row" onClick={() => openEdit(p)}>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded bg-canvas overflow-hidden shrink-0">
                          {p.images?.[0] && (
                            <img
                              src={p.images[0]}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="font-medium">{p.title}</div>
                      </div>
                    </td>
                    <td className="td">{p.category}</td>
                    <td className="td">
                      {p.salePrice > 0 ? (
                        <span>
                          {money(p.salePrice)}{" "}
                          <span className="text-soft line-through text-xs">
                            {money(p.price)}
                          </span>
                        </span>
                      ) : (
                        money(p.price)
                      )}
                    </td>
                    <td className="td">
                      <span
                        className={p.inventory <= 10 ? "text-danger font-semibold" : ""}
                      >
                        {p.inventory}
                      </span>
                    </td>
                    <td className="td">
                      <span
                        className="pill"
                        style={
                          p.status === "active"
                            ? { background: "#DCFCE7", color: "#15803D" }
                            : { background: "#EEE", color: "#666" }
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="td text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          del(p);
                        }}
                        className="text-danger text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit product" : "Add product"}
        wide
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </Field>
          <Field label="Slug (blank = auto)">
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </Field>
          <Field label="Category">
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </Field>
          <Field label="SKU">
            <input
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
          </Field>
          <Field label="Price (PKR)">
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </Field>
          <Field label="Sale price (0 = none)">
            <input
              type="number"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
            />
          </Field>
          <Field label="Inventory">
            <input
              type="number"
              value={form.inventory}
              onChange={(e) => setForm({ ...form, inventory: e.target.value })}
            />
          </Field>
          <Field label="Status">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">active</option>
              <option value="draft">draft</option>
            </select>
          </Field>
          <Field label="Description" full>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </Field>
          <Field label="Ingredients" full>
            <textarea
              rows={2}
              value={form.ingredients}
              onChange={(e) =>
                setForm({ ...form, ingredients: e.target.value })
              }
            />
          </Field>
          <Field label="Benefits — what this product treats/does (AI uses this to recommend)" full>
            <textarea
              rows={2}
              value={form.benefits}
              onChange={(e) =>
                setForm({ ...form, benefits: e.target.value })
              }
              placeholder="e.g. Fades acne marks and dark spots; brightens dull skin; evens tone"
            />
          </Field>
          <Field label="Image URLs — one per line (Google Drive public links)" full>
            <textarea
              rows={3}
              value={form.imagesText}
              onChange={(e) =>
                setForm({ ...form, imagesText: e.target.value })
              }
              placeholder="https://…/image1.jpg"
            />
          </Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              className="!w-auto"
              checked={form.featured}
              onChange={(e) =>
                setForm({ ...form, featured: e.target.checked })
              }
            />
            Featured on homepage
          </label>
        </div>
        {msg && <p className="text-danger text-sm mt-3">{msg}</p>}
        <div className="flex justify-end gap-3 mt-5">
          <button onClick={() => setOpen(false)} className="btn btn-ghost">
            Cancel
          </button>
          <button onClick={save} disabled={saving} className="btn">
            {saving ? "Saving…" : "Save product"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Field({ label, children, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="text-xs font-semibold text-soft block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}
