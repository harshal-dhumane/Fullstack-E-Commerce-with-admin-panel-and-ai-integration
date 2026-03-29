function AdminTableCard({ title, children }) {
  return (
    <section className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="mt-5 overflow-x-auto">{children}</div>
    </section>
  );
}

export default AdminTableCard;
