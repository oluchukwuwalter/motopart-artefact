"use client";

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateNode, useUpdateNode, useDeleteNode } from '@/hooks/fetch/use-taxonomy';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const SafeItemSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
});

// Added 'isLoading' to the destructuring here
export default function ItemColumn({ subCatId, subCatName, items, isLoading, confirmAction }: any) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(SafeItemSchema)
  });

  const columnRef = useRef<HTMLDivElement>(null);

  const createItem = useCreateNode(['items', subCatId]);
  const updateItem = useUpdateNode(['items', subCatId]);
  const deleteItem = useDeleteNode(['items', subCatId]);

  useEffect(() => {
    setTimeout(() => columnRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'end' }), 100);
  }, []);

  const onSubmit = async (formData: any) => {
    const payload = {
      name: formData.name,
      description: formData.description
    };

    const tid = toast.loading(editingId ? "Updating item..." : "Saving item...");

    try {
      if (editingId) {
        await updateItem.mutateAsync({ url: `/adminTaxonomy/global-items/${editingId}`, data: payload });
        setEditingId(null);
      } else {
        await createItem.mutateAsync({ url: `/adminTaxonomy/sub-categories/${subCatId}/global-items`, data: payload });
        setIsAdding(false);
      }
      reset({});
      toast.success("Item saved successfully!", { id: tid });
    } catch (err: any) {
      toast.error(err.message || "Failed to save item.", { id: tid });
      throw err;
    }
  };

  const handleDelete = (id: string) => {
    confirmAction(
      <><span className="text-red-600 font-bold">WARNING:</span> Delete this global item? This action cannot be undone and it will be removed from all vendors' inventories.</>,
      async () => {
        const tid = toast.loading("Deleting item...");
        try {
          await deleteItem.mutateAsync(`/adminTaxonomy/global-items/${id}`);
          toast.success("Item deleted.", { id: tid });
        } catch (e: any) {
          toast.error(e?.response?.data?.message || "Failed to delete item.", { id: tid });
          throw e;
        }
      }
    );
  };

  return (
    <div ref={columnRef} className="w-80 shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full max-h-200 animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl shrink-0">
        <h2 className="font-bold text-slate-800">Global Items</h2>
        <p className="text-[10px] uppercase font-bold tracking-widest text-btnbg truncate">in {subCatName}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isLoading ? (
          // SKELETON LOADER
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-full h-24 bg-slate-200 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : items.length === 0 && !isAdding && !editingId ? (
          <p className="text-sm text-slate-400 italic text-center py-8">Empty</p>
        ) : (
          items.map((item: any) => {
            if (editingId === item.id) {
              return (
                <form key={item.id} onSubmit={handleSubmit(onSubmit)} className="p-3 bg-slate-50 border-2 border-solid border-blue-400 rounded-lg space-y-2">
                  <div>
                    <input {...register("name")} placeholder="Item Name" className="w-full text-sm p-2 border rounded outline-none focus:border-blue-400" autoFocus />
                    {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1">{(errors.name as any).message}</p>}
                  </div>
                  <div>
                    <textarea {...register("description")} placeholder="Description (Min 5 chars)" rows={2} className="w-full text-sm p-2 border rounded outline-none focus:border-blue-400" />
                    {errors.description && <p className="text-[10px] text-red-500 font-bold mt-1">{(errors.description as any).message}</p>}
                  </div>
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
              <div key={item.id} className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                <p className="font-bold text-slate-800">{item.name}</p>
                <p className="text-xs text-slate-500 italic mt-1 line-clamp-2">"{item.description}"</p>
                <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                  <button onClick={() => { setEditingId(item.id); reset(item); setIsAdding(false); }} className="flex-1 text-xs font-bold text-slate-600 bg-slate-100 py-1.5 rounded hover:bg-slate-200 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="flex-1 text-xs font-bold text-red-600 bg-red-50 py-1.5 rounded hover:bg-red-100 transition-colors">Delete</button>
                </div>
              </div>
            );
          })
        )}

        {isAdding && (
          <form onSubmit={handleSubmit(onSubmit)} className="p-3 bg-slate-50 border-2 border-dashed border-btnbg rounded-lg space-y-2">
            <div>
              <input {...register("name")} placeholder="Item Name" className="w-full text-sm p-2 border rounded outline-none focus:border-btnbg" autoFocus />
              {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1">{(errors.name as any).message}</p>}
            </div>
            <div>
              <textarea {...register("description")} placeholder="Description (Min 5 chars)" rows={2} className="w-full text-sm p-2 border rounded outline-none focus:border-btnbg" />
              {errors.description && <p className="text-[10px] text-red-500 font-bold mt-1">{(errors.description as any).message}</p>}
            </div>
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
          <button onClick={() => { setIsAdding(true); reset({}); }} className="w-full bg-btnbg text-white py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-btnbg transition-colors">
            + Add Global Item
          </button>
        </div>
      )}
    </div>
  );
}