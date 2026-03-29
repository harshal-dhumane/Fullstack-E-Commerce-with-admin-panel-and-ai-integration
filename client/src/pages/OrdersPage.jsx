import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import EmptyState from "../components/shared/EmptyState";
import Loader from "../components/shared/Loader";
import { useAuth } from "../context/AuthContext";

function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [tracking, setTracking] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingTracking, setLoadingTracking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoadingOrders(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/my-orders");
        const loadedOrders = data.data || [];
        setOrders(loadedOrders);
        if (loadedOrders[0]?._id) {
          setSelectedOrderId(loadedOrders[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load orders");
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!user || !selectedOrderId) {
      setTracking(null);
      return;
    }

    const fetchTracking = async () => {
      try {
        setLoadingTracking(true);
        const { data } = await api.get(`/orders/${selectedOrderId}/tracking`);
        setTracking(data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load tracking details");
      } finally {
        setLoadingTracking(false);
      }
    };

    fetchTracking();
  }, [selectedOrderId, user]);

  if (!user) {
    return (
      <EmptyState
        title="Sign in to view orders"
        description="Your order history and tracking updates are available after login."
      />
    );
  }

  if (loadingOrders) {
    return <Loader label="Loading your orders..." />;
  }

  if (error && orders.length === 0) {
    return <EmptyState title="Orders unavailable" description={error} />;
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Complete your first checkout and your order tracking timeline will appear here."
      />
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-brand-600">
          Order Tracking
        </p>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Your recent orders</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          Review order status, tracking numbers, and delivery progress in one place.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="space-y-4">
            {orders.map((order) => (
              <button
                key={order._id}
                type="button"
                onClick={() => setSelectedOrderId(order._id)}
                className={`w-full rounded-[1.5rem] border p-4 text-left transition ${
                  selectedOrderId === order._id
                    ? "border-brand-500 bg-brand-50"
                    : "border-slate-200 hover:border-brand-300"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.25em] text-brand-600">
                      {order.status}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    ${Number(order.totalPrice).toFixed(2)}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {order.products?.length || 0} items |{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
          {loadingTracking ? (
            <Loader label="Loading tracking..." />
          ) : tracking ? (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">
                    Current Status
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {tracking.status}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Tracking number: {tracking.trackingNumber || "Assigned soon"}
                  </p>
                </div>
                <Link
                  to="/"
                  className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-600"
                >
                  Continue Shopping
                </Link>
              </div>

              <div className="space-y-4">
                {tracking.trackingEvents?.map((event) => (
                  <div
                    key={`${event.status}-${event.updatedAt}`}
                    className="rounded-[1.5rem] border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{event.status}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{event.note}</p>
                        {event.location ? (
                          <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-500">
                            {event.location}
                          </p>
                        ) : null}
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(event.updatedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Order items</p>
                <div className="mt-3 space-y-3">
                  {tracking.products?.map((item) => (
                    <div key={item.product?._id || item._id} className="flex items-center gap-3">
                      <img
                        src={item.product?.image}
                        alt={item.product?.name}
                        className="h-14 w-14 rounded-2xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {item.product?.name}
                        </p>
                        <p className="text-sm text-slate-600">
                          Qty {item.quantity} | ${Number(item.product?.price || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Select an order"
              description="Choose an order from the list to review its current tracking timeline."
            />
          )}
        </div>
      </div>
    </section>
  );
}

export default OrdersPage;
