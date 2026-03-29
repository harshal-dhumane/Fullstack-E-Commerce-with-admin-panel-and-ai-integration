const initialFormState = {
  name: "",
  price: "",
  description: "",
  image: "",
  category: "",
  brand: "",
  color: "",
  size: "",
  attributes: "",
  sizes: "",
  keywords: ""
};

function AdminProductForm({
  formData,
  onChange,
  onSubmit,
  onCancel,
  isEditing,
  loading
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-soft"
    >
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { name: "name", label: "Product Name", type: "text" },
          { name: "price", label: "Price", type: "number" },
          { name: "category", label: "Category", type: "text" },
          { name: "brand", label: "Brand", type: "text" },
          { name: "color", label: "Color", type: "text" },
          { name: "size", label: "Primary Size", type: "text" },
          { name: "image", label: "Image URL", type: "text" }
        ].map((field) => (
          <label key={field.name} className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              {field.label}
            </span>
            <input
              type={field.type}
              name={field.name}
              value={formData[field.name]}
              onChange={onChange}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              required
            />
          </label>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="mb-2 block text-sm font-medium text-slate-300">
          Description
        </span>
        <textarea
          name="description"
          value={formData.description}
          onChange={onChange}
          rows="4"
          className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
          required
        />
      </label>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[
          { name: "attributes", label: "Attributes", placeholder: "running, waterproof" },
          { name: "sizes", label: "Sizes", placeholder: "7, 8, 9, 10" },
          { name: "keywords", label: "Keywords", placeholder: "sport, lightweight, men" }
        ].map((field) => (
          <label key={field.name} className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              {field.label}
            </span>
            <input
              type="text"
              name={field.name}
              value={formData[field.name]}
              onChange={onChange}
              placeholder={field.placeholder}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
            />
          </label>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? isEditing
              ? "Updating..."
              : "Saving..."
            : isEditing
              ? "Update Product"
              : "Add Product"}
        </button>
        {isEditing ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

AdminProductForm.initialFormState = initialFormState;

export default AdminProductForm;
