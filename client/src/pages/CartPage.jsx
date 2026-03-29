import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import CartItem from "../components/cart/CartItem";
import EmptyState from "../components/shared/EmptyState";
import SectionHeading from "../components/shared/SectionHeading";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function CartPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );
  const deliveryFee = totalPrice > 0 ? 12 : 0;
  const grandTotal = totalPrice + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add products from the home page to start building an order."
      />
    );
  }

  const handleCheckout = async () => {
    if (!user) {
      showToast({
        title: "Login required",
        message: "Sign in before starting checkout.",
        tone: "info"
      });
      navigate("/auth");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { data } = await api.post("/payments/create-checkout-session", {
        items: cartItems
      });

      if (data?.data?.url) {
        window.location.href = data.data.url;
      } else {
        setError("Unable to start payment session");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Payment initialization failed");
      showToast({
        title: "Checkout failed",
        message: err.response?.data?.message || "Payment initialization failed",
        tone: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-8">
      <SectionHeading
        eyebrow="Cart"
        title="Review your premium selection"
        description="Refined quantity controls, a clear order summary, and a strong checkout call-to-action keep the cart focused and easy to use."
      />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {cartItems.map((item) => (
            <CartItem
              key={item._id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeFromCart}
            />
          ))}
        </div>

        <aside className="h-fit rounded-[2.25rem] border border-white/70 bg-white/95 p-6 shadow-soft backdrop-blur">
          <div className="rounded-[1.75rem] bg-slate-950 p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Checkout
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">Order Summary</h1>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Secure checkout with a focused, premium summary panel.
            </p>
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          ) : null}

          <div className="mt-6 space-y-4 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Items</span>
              <span>{cartItems.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Delivery</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-base font-semibold text-slate-900">Grand Total</span>
              <span className="text-2xl font-bold tracking-tight text-slate-950">
                ${grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading}
            className="mt-6 w-full rounded-full bg-accent-500 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Redirecting to Stripe..." : "Proceed to Checkout"}
          </button>
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast({
                title: "Cart cleared",
                message: "Your cart is now empty.",
                tone: "info"
              });
            }}
            className="mt-3 w-full rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700"
          >
            Clear Cart
          </button>
        </aside>
      </div>
    </section>
  );
}

export default CartPage;
