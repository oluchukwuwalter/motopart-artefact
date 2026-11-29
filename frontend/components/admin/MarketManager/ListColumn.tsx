"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';

export default function ListColumn({ title, subtitle, items, isLoading, selectedId, onSelect, onAdd, onEdit, onDelete, schema, fields }: any) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data: any) => {
    try {
      if (editingId) {
        await onEdit(editingId, data);
        setEditingId(null);
      } else {
        await onAdd(data);
        setIsAdding(false);
      }
      reset({});
    } catch (error) {
      // Intentionally left blank so user can correct the form
    }
  };

  return (
    <div className="w-72 shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full max-h-200 animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl shrink-0">
        <h2 className="font-bold text-slate-800">{title}</h2>
        {subtitle && <p className="text-[10px] uppercase font-bold tracking-widest text-btnbg truncate">{subtitle}</p>}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="space-y-2 p-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-full h-10 bg-slate-200 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : items.length === 0 && !isAdding && !editingId ? (
          <p className="text-sm text-slate-400 italic text-center py-8">Empty</p>
        ) : (
          items.map((item: any) => {
            const isSelected = selectedId === item.id;

            if (editingId === item.id) {
              return (
                <form key={item.id} onSubmit={handleSubmit(onSubmit)} className="p-3 bg-slate-50 border-2 border-solid border-blue-400 rounded-lg space-y-2">
                  {fields.map((field: any) => (
                    <div key={field.name}>
                      {field.isTextArea ? (
                        <textarea {...register(field.name)} placeholder={field.placeholder} className="w-full text-sm p-2 border rounded outline-none focus:border-blue-400" rows={2} />
                      ) : (
                        <input {...register(field.name)} placeholder={field.placeholder} className="w-full text-sm p-2 border rounded outline-none focus:border-blue-400" />
                      )}
                      {errors[field.name] && (
                        <p className="text-[10px] text-red-500 font-bold mt-1">{(errors[field.name] as any).message}</p>
                      )}
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={isSubmitting} className="flex-1 flex justify-center items-center bg-blue-600 text-white text-xs font-bold py-2 rounded hover:bg-blue-700 disabled:bg-blue-400">
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                    </button>
                    <button type="button" disabled={isSubmitting} onClick={() => { setEditingId(null); reset({}); }} className="flex-1 bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded hover:bg-slate-300 disabled:opacity-50">Cancel</button>
                  </div>
                </form>
              );
            }

            return (
              <div key={item.id} className={`w-full flex items-center justify-between rounded-lg transition-colors group ${isSelected ? 'bg-slate-800 text-white' : 'hover:bg-slate-100'}`}>
                <button onClick={() => onSelect(item)} className="flex-1 text-left px-4 py-3 text-sm font-medium truncate">
                  {item.name}
                </button>
                <div className={`flex items-center gap-3 pr-4 ${isSelected ? 'text-slate-300' : 'opacity-0 group-hover:opacity-100'}`}>
                  <button onClick={(e) => { e.stopPropagation(); setEditingId(item.id); reset(item); setIsAdding(false); }} className="text-[10px] uppercase font-bold hover:text-blue-400">Edit</button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} className="text-[10px] uppercase font-bold hover:text-red-400">Del</button>
                </div>
              </div>
            );
          })
        )}

        {isAdding && (
          <form onSubmit={handleSubmit(onSubmit)} className="p-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg space-y-2">
            {fields.map((f: any) => (
              <div key={f.name}>
                {f.isTextArea ? (
                  <textarea {...register(f.name)} placeholder={f.placeholder} className="w-full text-sm p-2 border rounded outline-none focus:border-btnbg" rows={2} />
                ) : (
                  <input {...register(f.name)} placeholder={f.placeholder} className="w-full text-sm p-2 border rounded outline-none focus:border-btnbg" autoFocus={f.name === 'name'} />
                )}
                {errors[f.name] && (
                  <p className="text-[10px] text-red-500 font-bold mt-1">{(errors[f.name] as any).message}</p>
                )}
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={isSubmitting} className="flex-1 flex justify-center items-center bg-slate-800 text-white text-xs font-bold py-2 rounded hover:bg-slate-900 disabled:bg-slate-600">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
              </button>
              <button type="button" disabled={isSubmitting} onClick={() => { setIsAdding(false); reset({}); }} className="flex-1 bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded hover:bg-slate-300 disabled:opacity-50">Cancel</button>
            </div>
          </form>
        )}
      </div>

      {!isAdding && !editingId && (
        <div className="p-3 border-t border-slate-100 shrink-0">
          <button onClick={() => { setIsAdding(true); reset({}); }} className="w-full border-2 border-dashed text-slate-500 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors">
            + Add New
          </button>
        </div>
      )}
    </div>
  );
}