function AdminSectionHeader({ eyebrow, title, description }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300">
        {eyebrow}
      </p>
      <h1 className="text-3xl font-bold text-white sm:text-4xl">{title}</h1>
      <p className="max-w-3xl text-sm leading-7 text-slate-400">{description}</p>
    </div>
  );
}

export default AdminSectionHeader;
