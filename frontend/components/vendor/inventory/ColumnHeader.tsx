export default function ColumnHeader({ title, subtitle }: { title: string, subtitle: string }) {
  return (
    <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl shrink-0">
      <h2 className="font-bold text-slate-800">{title}</h2>
      <p className="text-[10px] uppercase font-bold tracking-widest text-brand truncate">{subtitle}</p>
    </div>
  );
}
export function Mainheader() {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Manager</h1>
        <p className="text-sm text-slate-500">Create your first Item to start selling.</p>
      </div>
    </header>
  );
}


