import { useEffect, useState } from "react";
import api from "../../api/axios";
import AdminSectionHeader from "../../components/admin/AdminSectionHeader";
import AdminTableCard from "../../components/admin/AdminTableCard";

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get("/auth/users");
        setUsers(data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load users");
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="space-y-8">
      <AdminSectionHeader
        eyebrow="Accounts"
        title="User Directory"
        description="View registered users and quickly identify which accounts have administrative access."
      />

      {error ? (
        <div className="rounded-2xl border border-red-700 bg-red-950/60 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <AdminTableCard title="All Users">
        <table className="min-w-full text-left text-sm text-slate-300">
          <thead className="text-xs uppercase tracking-[0.2em] text-slate-500">
            <tr>
              <th className="pb-4">Name</th>
              <th className="pb-4">Email</th>
              <th className="pb-4">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((user) => (
              <tr key={user._id}>
                <td className="py-4 font-medium text-white">{user.name}</td>
                <td className="py-4">{user.email}</td>
                <td className="py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      user.isAdmin
                        ? "bg-cyan-950 text-cyan-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {user.isAdmin ? "Admin" : "Customer"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTableCard>
    </div>
  );
}

export default AdminUsersPage;
