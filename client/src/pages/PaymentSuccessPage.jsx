import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/shared/Loader";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const hasConfirmedRef = useRef(false);

  useEffect(() => {
    const verifySession = async () => {
      if (!sessionId) {
        setError("Missing payment session");
        setLoading(false);
        return;
      }

      if (hasConfirmedRef.current) {
        setLoading(false);
        return;
      }

      try {
        hasConfirmedRef.current = true;
        const { data } = await api.get(`/payments/session/${sessionId}`);
        setSession(data.data);

        if (data.data?.paymentStatus === "paid") {
          const confirmedOrder = await api.post(`/payments/session/${sessionId}/confirm`);
          setOrder(confirmedOrder.data.data);
          clearCart();
          showToast({
            title: "Order confirmed",
            message: "Your payment was captured and the order is now being tracked.",
            tone: "success"
          });
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to verify payment");
        showToast({
          title: "Payment verification failed",
          message: err.response?.data?.message || "Unable to verify payment",
          tone: "error"
        });
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [clearCart, sessionId, showToast]);

  if (loading) {
    return <Loader label="Verifying payment..." />;
  }

  return (
    <section className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-[0.35em] text-brand-600">
        Payment Status
      </p>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">
        {session?.paymentStatus === "paid" ? "Payment successful" : "Payment pending"}
      </h1>
      <p className="mt-4 text-sm leading-7 text-slate-600">
        {error
          ? error
          : session?.paymentStatus === "paid"
            ? "Your payment was confirmed successfully. You can continue shopping or review your orders."
            : "Your checkout session was created, but payment has not been confirmed yet."}
      </p>
      {session?.amountTotal ? (
        <p className="mt-4 text-lg font-semibold text-slate-900">
          Amount paid: ${(session.amountTotal / 100).toFixed(2)}
        </p>
      ) : null}
      {order?.trackingNumber ? (
        <p className="mt-2 text-sm text-slate-600">
          Tracking number: <span className="font-semibold text-slate-900">{order.trackingNumber}</span>
        </p>
      ) : null}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/orders"
          className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Track Order
        </Link>
        <Link
          to="/"
          className="rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Back to Store
        </Link>
        <Link
          to="/cart"
          className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-600"
        >
          View Cart
        </Link>
      </div>
    </section>
  );
}

export default PaymentSuccessPage;
