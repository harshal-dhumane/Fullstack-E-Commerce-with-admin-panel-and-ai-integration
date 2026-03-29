import { Link, NavLink } from "react-router-dom";
import MotionButton from "../shared/MotionButton";
import ThemeToggle from "../shared/ThemeToggle";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";

function NavPill({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-full px-4 py-2 transition ${
          isActive
            ? "bg-slate-950 text-white dark:bg-brand-500 dark:text-white"
            : "hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function IconShell({ children, badge, label, onClick, to }) {
  const className =
    "group relative flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/85 text-slate-700 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-600 hover:shadow-soft dark:border-slate-700/70 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-brand-500/50 dark:hover:text-brand-200";

  const content = (
    <>
      {children}
      {badge ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
          {badge}
        </span>
      ) : null}
    </>
  );

  if (to) {
    return (
      <NavLink to={to} aria-label={label} className={className}>
        {content}
      </NavLink>
    );
  }

  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {content}
    </button>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const { showToast } = useToast();

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-slate-100/80 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/75">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-full border border-white/70 bg-white/85 px-4 py-2.5 shadow-sm transition duration-300 hover:shadow-soft dark:border-slate-700/70 dark:bg-slate-900/85"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-sm font-bold text-white">
              SV
            </span>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                ShopVerse
              </p>
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
                Premium Store
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/70 bg-white/70 p-1 text-sm font-medium text-slate-600 shadow-sm md:flex dark:border-slate-700/70 dark:bg-slate-900/80 dark:text-slate-300">
            <NavPill to="/">Home</NavPill>
            <NavPill to="/orders">Orders</NavPill>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <IconShell
            label="Wishlist"
            onClick={() =>
              showToast({
                title: "Wishlist is coming soon",
                message: "This premium UI is ready for a saved-items flow next.",
                tone: "info"
              })
            }
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]">
              <path
                d="M12 20.5 4.8 13.6a4.9 4.9 0 0 1 6.9-6.9L12 7l.3-.3a4.9 4.9 0 1 1 6.9 6.9L12 20.5Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconShell>
          <IconShell label="Cart" to="/cart" badge={cartCount || undefined}>
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]">
              <path
                d="M3 4h2l2.6 10.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L21 7H7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="19" r="1.5" />
              <circle cx="18" cy="19" r="1.5" />
            </svg>
          </IconShell>
          {user ? (
            <>
              <div className="hidden rounded-full border border-white/70 bg-white/85 px-4 py-2 text-right shadow-sm sm:block dark:border-slate-700/70 dark:bg-slate-900/85">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  Signed in
                </p>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">{user.name}</p>
              </div>
              <IconShell label="Profile" to="/orders">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20a7 7 0 0 1 14 0" strokeLinecap="round" />
                </svg>
              </IconShell>
              <MotionButton
                type="button"
                onClick={logout}
                className="hidden rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 sm:inline-flex dark:bg-brand-500 dark:hover:bg-brand-600"
              >
                Logout
              </MotionButton>
            </>
          ) : (
            <NavLink
              to="/auth"
              className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
            >
              Sign In
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
