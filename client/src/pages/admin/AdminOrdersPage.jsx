import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminSectionHeader from "../../components/admin/AdminSectionHeader";
import AdminTableCard from "../../components/admin/AdminTableCard";
import { useToast } from "../../context/ToastContext";

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [trackingUpdates, setTrackingUpdates] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { showToast } = useToast();

  const fetchOrders = async () => {
    try {
      const { data } = await api.get("/orders");
      setOrders(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleTrackingFieldChange = (orderId, field, value) => {
    setTrackingUpdates((current) => ({
      ...current,
      [orderId]: {
        ...current[orderId],
        [field]: value
      }
    }));
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      setError("");
      setMessage("");
      const trackingUpdate = trackingUpdates[orderId] || {};
      await api.put(`/orders/${orderId}/status`, {
        status,
        note: trackingUpdate.note,
        location: trackingUpdate.location,
        trackingNumber: trackingUpdate.trackingNumber
      });
      setMessage("Order status updated.");
      showToast({
        title: "Order updated",
        message: `Status changed to ${status}.`,
        tone: "success"
      });
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order");
      showToast({
        title: "Order update failed",
        message: err.response?.data?.message || "Unable to update order",
        tone: "error"
      });
    }
  };

  return (
    <div className="space-y-8">
      <AdminSectionHeader
        eyebrow="Operations"
        title="Order Management"
        description="Review every order in the system and update fulfillment status directly from the dashboard."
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

      <AdminTableCard title="All Orders">
        <table className="min-w-full text-left text-sm text-slate-300">
          <thead className="text-xs uppercase tracking-[0.2em] text-slate-500">
            <tr>
              <th className="pb-4">Customer</th>
              <th className="pb-4">Items</th>
              <th className="pb-4">Total</th>
              <th className="pb-4">Status</th>
              <th className="pb-4">Tracking</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {orders.map((order) => (
              <tr key={order._id}>
                <td className="py-4">
                  <p className="font-medium text-white">{order.user?.name || "Unknown"}</p>
                  <p className="text-xs text-slate-500">{order.user?.email}</p>
                </td>
                <td className="py-4">{order.products?.length || 0}</td>
                <td className="py-4">${Number(order.totalPrice).toFixed(2)}</td>
                <td className="py-4">
                  <select
                    value={order.status}
                    onChange={(event) =>
                      handleStatusChange(order._id, event.target.value)
                    }
                    className="rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-4">
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder={order.trackingNumber || "Tracking number"}
                      onChange={(event) =>
                        handleTrackingFieldChange(
                          order._id,
                          "trackingNumber",
                          event.target.value
                        )
                      }
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400"
                    />
                    <input
                      type="text"
                      placeholder="Location update"
                      onChange={(event) =>
                        handleTrackingFieldChange(order._id, "location", event.target.value)
                      }
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400"
                    />
                    <input
                      type="text"
                      placeholder="Status note"
                      onChange={(event) =>
                        handleTrackingFieldChange(order._id, "note", event.target.value)
                      }
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400"
                    />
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

export default AdminOrdersPage;
