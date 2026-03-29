import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-slate-800 bg-slate-900 p-6 lg:border-b-0 lg:border-r">
          <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-cyan-500 p-5 text-slate-950">
            <p className="text-xs font-semibold uppercase tracking-[0.3em]">
              Admin Panel
            </p>
            <h1 className="mt-3 text-2xl font-bold">ShopVerse Control</h1>
            <p className="mt-2 text-sm font-medium">{user?.email}</p>
          </div>

          <nav className="mt-8 space-y-2">
            {[
              { to: "/admin/products", label: "Products" },
              { to: "/admin/orders", label: "Orders" },
              { to: "/admin/users", label: "Users" }
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-white text-slate-950"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 flex gap-3">
            <a
              href="/"
              className="flex-1 rounded-full border border-slate-700 px-4 py-3 text-center text-sm font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              Storefront
            </a>
            <button
              type="button"
              onClick={logout}
              className="flex-1 rounded-full bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
            >
              Logout
            </button>
          </div>
        </aside>

        <main className="p-4 sm:p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
