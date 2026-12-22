export function ModelTableHeader() {
  return (
    <div className="data grid grid-cols-[minmax(260px,2fr)_minmax(108px,0.65fr)_minmax(105px,0.65fr)_minmax(90px,0.55fr)_minmax(110px,0.65fr)_auto] gap-4 border-y border-[var(--line)] bg-[rgb(22_16_12/0.94)] px-3 py-2.5 text-[10px] uppercase tracking-[0.1em] text-[var(--faint)] max-lg:grid-cols-[minmax(220px,2fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_auto] max-sm:hidden">
      <span>Resource</span>
      <span>Evidence</span>
      <span>Price</span>
      <span className="max-lg:hidden">Context</span>
      <span>Status</span>
      <span className="text-right">Actions</span>
    </div>
  );
}

