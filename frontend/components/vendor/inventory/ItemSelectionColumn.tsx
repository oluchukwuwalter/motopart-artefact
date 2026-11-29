"use client";

import { useState, useRef } from 'react';
import { ImagePlus, X, Edit2, Loader2 } from 'lucide-react';
import ColumnHeader from './ColumnHeader';
import { uploadImageToR2 } from '@/lib/r2';
import { CAR_MAKES } from '@/lib/constants/globalconstants';
import { VendorItem } from '@/lib/types/type';

export default function ItemSelectionColumn({ subCatName, items, isLoading, joinedItems, onAddItem, onRemoveItem }: any) {
  const [addingItemId, setAddingItemId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
    e.target.value = '';
  };

  const handleEditClick = (data: VendorItem) => {
    setAddingItemId(data.id);
    setPrice(data.price.toString());
    setQty(data.quantity.toString());
    setImagePreview(data.image);
    setImageFile(null);
    setDescription(data.description);
    setMake(data.make);
    setModel(data.model);
  };

  const handleSave = async () => {
    if (!price || !qty || !make || !model || addingItemId === null) {
      alert("Please fill in all required fields (Price, Qty, Make, Model)");
      return;
    }

    try {
      setIsUploading(true);
      let finalImageUrl = imagePreview || "";

      if (imageFile) {
        finalImageUrl = await uploadImageToR2(imageFile,'products/images',);
      }

      await onAddItem({
        id: addingItemId,
        price: parseFloat(price),
        quantity: parseInt(qty),
        image: finalImageUrl,
        description,
        make,
        model
      } as VendorItem);

      handleCancel();
    } catch (error) {
      alert("Failed to upload image. Please try again.");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    setAddingItemId(null);
    setPrice("");
    setQty("");
    setImagePreview(null);
    setImageFile(null);
    setDescription("");
    setMake("");
    setModel("");
  };

  const sortedItems = [...items].sort((a, b) => {
    const isAJoined = joinedItems.some((i: VendorItem) => i.id === a.id);
    const isBJoined = joinedItems.some((i: VendorItem) => i.id === b.id);
    if (isAJoined && !isBJoined) return 1;
    if (!isAJoined && isBJoined) return -1;
    return 0;
  });

  return (
    <div className="w-80 shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full max-h-200 animate-in fade-in slide-in-from-left-4 duration-300">
      <ColumnHeader title="Inventory Items" subtitle={`in ${subCatName}`} />

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-full h-24 bg-slate-200 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : sortedItems.length === 0 ? (
          <p className="text-sm text-slate-400 italic text-center py-8">No items found.</p>
        ) : (
          sortedItems.map((item: any) => {
            const joinedData = joinedItems.find((i: VendorItem) => i.id === item.id);
            const isJoined = !!joinedData;
            const isEditing = addingItemId === item.id;

            return (
              <div key={item.id} className={`p-3 border rounded-lg shadow-sm transition-colors ${isJoined ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>

                <p className="font-bold text-slate-800">{item.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>

                {isJoined && !isEditing && (
                  <div className="mt-3 pt-3 border-t border-green-200/50 space-y-2">
                    {joinedData.image && (
                      <img src={joinedData.image} alt="Part" className="w-full h-24 object-cover rounded-md border border-green-200/50" />
                    )}
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleEditClick(joinedData)} className="flex-1 flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-bold text-slate-600 bg-slate-200 py-2 rounded hover:bg-slate-300 transition-colors">
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => onRemoveItem(item.id)} className="flex-1 flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-bold text-red-600 bg-red-100 py-2 rounded hover:bg-red-200 transition-colors">
                        <X className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                )}

                {isEditing && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                    <div className="relative">
                      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                      {imagePreview ? (
                        <div
                          className="relative w-full h-28 rounded-md overflow-hidden border border-slate-200 group cursor-pointer"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            onClick={(e) => { e.stopPropagation(); setImagePreview(null); setImageFile(null); }}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-sm"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => fileInputRef.current?.click()} className="w-full h-20 border-2 border-dashed border-slate-300 rounded-md flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 hover:border-slate-400 transition-colors">
                          <ImagePlus className="w-5 h-5 mb-1" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Upload Image (Opt)</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select value={make} onChange={e => setMake(e.target.value)} className="w-full text-sm p-2 border rounded outline-none bg-white text-slate-600">
                        <option value="" disabled>Make *</option>
                        {CAR_MAKES.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input type="text" placeholder="Model *" value={model} onChange={e => setModel(e.target.value)} className="w-full text-sm p-2 border rounded outline-none" />
                    </div>

                    <textarea placeholder="Item Description (Condition, Warranty, etc.)" value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full text-sm p-2 border rounded outline-none resize-none" />

                    <div className="flex gap-2">
                      <input type="number" placeholder="Price ($) *" value={price} onChange={e => setPrice(e.target.value)} className="w-full text-sm p-2 border rounded outline-none" />
                      <input type="number" placeholder="Qty *" value={qty} onChange={e => setQty(e.target.value)} className="w-full text-sm p-2 border rounded outline-none" />
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button onClick={handleSave} disabled={isUploading} className="flex-1 flex justify-center items-center bg-green-600 text-white text-xs font-bold py-2.5 rounded hover:bg-green-700 disabled:bg-green-400">
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Item"}
                      </button>
                      <button onClick={handleCancel} disabled={isUploading} className="flex-1 bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded hover:bg-slate-300">Cancel</button>
                    </div>
                  </div>
                )}
                {!isJoined && !isEditing && (
                  <button onClick={() => setAddingItemId(item.id)} className="w-full mt-3 bg-slate-800 text-white text-xs font-bold py-2 rounded hover:bg-slate-900 transition-colors">
                    + Add to My Inventory
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}