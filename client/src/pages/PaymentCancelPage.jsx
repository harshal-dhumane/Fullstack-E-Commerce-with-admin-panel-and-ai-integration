import { Link } from "react-router-dom";

function PaymentCancelPage() {
  return (
    <section className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-[0.35em] text-amber-600">
        Payment Cancelled
      </p>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">
        Checkout was not completed
      </h1>
      <p className="mt-4 text-sm leading-7 text-slate-600">
        No worries. Your cart is still here, and you can return to checkout whenever
        you are ready.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/cart"
          className="rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Return to Cart
        </Link>
        <Link
          to="/"
          className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-600"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}

export default PaymentCancelPage;
