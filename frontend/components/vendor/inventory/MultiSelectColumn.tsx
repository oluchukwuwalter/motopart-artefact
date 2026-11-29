import { Loader2 } from 'lucide-react';
import ColumnHeader from './ColumnHeader';

export default function MultiSelectColumn({
  title, subtitle, items, isLoading, joinedIds, viewedId,
  onToggleJoin, onAddAll, onView,
  loadingIds = [], isAddingAll = false
}: any) {
  return (
    <div className="w-72 shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full max-h-200 animate-in fade-in slide-in-from-left-4 duration-300">
      <ColumnHeader title={title} subtitle={subtitle} />

      {items.length > 0 && !isLoading && (
        <div className="p-2 border-b border-slate-100">
          <button
            onClick={onAddAll}
            disabled={isAddingAll}
            className="w-full flex justify-center items-center gap-2 bg-slate-800 text-white text-xs font-bold py-2 rounded-lg hover:bg-slate-900 transition-colors disabled:bg-slate-600"
          >
            {isAddingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : `+ Add All ${title}`}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="space-y-2 p-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-full h-10 bg-slate-200 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-400 italic text-center py-8">Empty</p>
        ) : (
          items.map((item: any) => {
            const isJoined = joinedIds.includes(item.id);
            const isViewed = viewedId === item.id;
            const isItemLoading = loadingIds.includes(item.id);

            return (
              <div key={item.id} className={`w-full flex flex-col rounded-lg border transition-colors ${isJoined ? 'border-brand/30 bg-brand/5' : 'border-transparent hover:bg-slate-50'} ${isViewed ? 'ring-1 ring-slate-300 shadow-sm' : ''}`}>
                <div className="flex items-center justify-between p-2">

                  <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    {isItemLoading ? (
                      <Loader2 className="w-4 h-4 text-brand animate-spin" />
                    ) : (
                      <input
                        type="checkbox"
                        checked={isJoined}
                        onChange={(e) => onToggleJoin(item.id, e.target.checked)}
                        className="w-4 h-4 text-brand rounded focus:ring-brand cursor-pointer"
                      />
                    )}
                    <span className="font-semibold text-sm text-slate-800 truncate">{item.name}</span>
                  </div>
                  {isJoined && (
                    <button onClick={() => onView(item.id)} className={`ml-2 px-2 py-1 rounded text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition-colors ${isViewed ? 'bg-slate-800 text-white hover:bg-slate-700 hover:text-white' : ''}`}>
                      →
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}