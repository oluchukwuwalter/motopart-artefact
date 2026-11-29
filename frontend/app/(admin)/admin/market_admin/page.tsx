"use client";

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/auth/api-client';
import { Eye, EyeOff, RefreshCw, Loader2, Trash2 } from 'lucide-react';

export default function MarketAdminManager() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { data: admins, isLoading, error: queryError } = useQuery({
    queryKey: ['market-admins'],
    queryFn: () => apiClient.get('/super-admin/market-admins').then(res => res.data),
  });

  const generatePassword = () => {
    const newPass = Math.random().toString(36).slice(-8) + '!A1';
    setPassword(newPass);
  };

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/super-admin/market-admins', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-admins'] });
      toast.success("Admin created successfully");
      setEmail('');
      setPassword('');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to create admin";
      toast.error(msg);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/super-admin/market-admins/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-admins'] });
      toast.success("Admin removed");
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to remove admin";
      toast.error(msg);
    }
  });

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border">
      <h2 className="text-lg font-bold mb-4">Manage Market Admins</h2>
      
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input 
          placeholder="Email address" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          className="border p-2 rounded flex-1" 
          disabled={createMutation.isPending}
        />
        
        <div className="relative flex-1">
          <input 
            placeholder="Type or Generate password" 
            type={showPassword ? "text" : "password"} 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            className="border p-2 rounded w-full pr-20" 
            disabled={createMutation.isPending}
          />
          <div className="absolute right-2 top-2 flex gap-2 text-slate-400">
            <button type="button" onClick={generatePassword}><RefreshCw size={18} /></button>
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
               {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button 
          onClick={() => createMutation.mutate({ email, password })} 
          disabled={createMutation.isPending || !email || !password}
          className="bg-orange-600 text-white px-4 py-2 rounded flex items-center justify-center min-w-20 disabled:opacity-50"
        >
          {createMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : "Add"}
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-4 text-slate-500 flex items-center justify-center gap-2">
           <Loader2 className="animate-spin" size={18} /> Loading admins...
        </div>
      )}

      {queryError && (
        <div className="text-red-500 py-4 text-sm">Failed to load market admins.</div>
      )}

      <div className="space-y-2">
        {admins?.map((admin: any) => (
          <div key={admin.id} className="flex justify-between items-center p-3 bg-slate-50 rounded">
            <span>{admin.email}</span>
            <button 
              onClick={() => deleteMutation.mutate(admin.id)} 
              disabled={deleteMutation.isPending}
              className="text-red-500 hover:text-red-700 disabled:opacity-50"
            >
              {deleteMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}