import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminProductForm from "../../components/admin/AdminProductForm";
import AdminSectionHeader from "../../components/admin/AdminSectionHeader";
import AdminTableCard from "../../components/admin/AdminTableCard";

function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(AdminProductForm.initialFormState);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/products");
      setProducts(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(AdminProductForm.initialFormState);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        attributes: formData.attributes,
        sizes: formData.sizes,
        keywords: formData.keywords
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setMessage("Product added successfully.");
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name,
      price: String(product.price),
      description: product.description,
      image: product.image,
      category: product.category,
      brand: product.brand || "",
      color: product.color || "",
      size: product.size || "",
      attributes: Array.isArray(product.attributes) ? product.attributes.join(", ") : "",
      sizes: Array.isArray(product.sizes) ? product.sizes.join(", ") : "",
      keywords: Array.isArray(product.keywords) ? product.keywords.join(", ") : ""
    });
  };

  const handleDelete = async (productId) => {
    try {
      setError("");
      setMessage("");
      await api.delete(`/products/${productId}`);
      setMessage("Product deleted successfully.");
      if (editingId === productId) {
        resetForm();
      }
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product");
    }
  };

  return (
    <div className="space-y-8">
      <AdminSectionHeader
        eyebrow="Catalog"
        title="Product Management"
        description="Create, update, and remove products from the storefront. All actions here are protected for admin accounts only."
      />

      {message ? (
        <div className="rounded-2xl border border-emerald-700 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-2xl border border-red-700 bg-red-950/60 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <AdminProductForm
        formData={formData}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={resetForm}
        isEditing={Boolean(editingId)}
        loading={loading}
      />

      <AdminTableCard title="Existing Products">
        <table className="min-w-full text-left text-sm text-slate-300">
          <thead className="text-xs uppercase tracking-[0.2em] text-slate-500">
            <tr>
              <th className="pb-4">Name</th>
              <th className="pb-4">Category</th>
              <th className="pb-4">Price</th>
              <th className="pb-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((product) => (
              <tr key={product._id}>
                <td className="py-4 font-medium text-white">{product.name}</td>
                <td className="py-4">{product.category}</td>
                <td className="py-4">${Number(product.price).toFixed(2)}</td>
                <td className="py-4">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="rounded-full border border-cyan-700 px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-950"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product._id)}
                      className="rounded-full border border-red-700 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-950"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTableCard>
    </div>
  );
}

export default AdminProductsPage;
