function CartItem({ item, onUpdateQuantity, onRemove }) {
  return (
    <article className="flex flex-col gap-4 rounded-[2rem] border border-white/70 bg-white/95 p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-glow sm:flex-row">
      <img
        src={item.image}
        alt={item.name}
        className="h-28 w-full rounded-[1.5rem] object-cover sm:w-32"
      />

      <div className="flex-1">
        <div className="flex flex-col justify-between gap-3 sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
              {item.category}
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
              {item.name}
            </h2>
          </div>
          <p className="text-lg font-bold text-slate-950">${Number(item.price).toFixed(2)}</p>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-fit items-center rounded-full border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-semibold text-slate-700 transition hover:bg-white"
            >
              -
            </button>
            <span className="min-w-[3rem] text-center text-sm font-semibold text-slate-900">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-semibold text-slate-700 transition hover:bg-white"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item._id)}
            className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export default CartItem;
