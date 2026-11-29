"use client";

import { useState } from 'react';
import { Mail, MailOpen, Trash2, Eye, X, Loader2, Calendar, User, AtSign, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminFeedbacks, useMarkFeedbackRead, useDeleteFeedback } from '@/hooks/fetch/use-admin-feedback';

export default function AdminFeedbackClient() {
  const { data: feedbacks = [], isLoading } = useAdminFeedbacks();
  const markAsRead = useMarkFeedbackRead();
  const deleteFeedback = useDeleteFeedback();

  const [selectedFeedback, setSelectedFeedback] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null); // NEW: Track item to delete

  // Sort: Unread first, then by newest Date
  const sortedFeedbacks = [...feedbacks].sort((a, b) => {
    if (a.isRead === b.isRead) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return a.isRead ? 1 : -1;
  });

  const handleView = (feedback: any) => {
    setSelectedFeedback(feedback);
    // Mark as read in the background if it's currently unread
    if (!feedback.isRead) {
      markAsRead.mutate(feedback.id);
    }
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingId(id); // Open the custom dialog
  };

  const confirmDelete = () => {
    if (!deletingId) return;
    const tid = toast.loading("Deleting feedback...");
    deleteFeedback.mutate(deletingId, {
      onSuccess: () => {
        toast.success("Feedback deleted.", { id: tid });
        setDeletingId(null); // Close dialog on success
      },
      onError: () => {
        toast.error("Failed to delete.", { id: tid });
        setDeletingId(null); // Close dialog on error
      },
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {deletingId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl flex flex-col p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Delete Feedback?</h3>
            </div>
            <p className="text-sm text-slate-500 mb-8 pl-1">
              This action cannot be undone. Are you sure you want to permanently remove this message?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeletingId(null)}
                disabled={deleteFeedback.isPending}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteFeedback.isPending}
                className="px-5 py-2.5 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {deleteFeedback.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedFeedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <MailOpen className="w-5 h-5 text-tcolor" /> Feedback Details
              </h2>
              <button onClick={() => setSelectedFeedback(null)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-1"><User className="w-3.5 h-3.5" /> Sender</div>
                  <p className="font-semibold text-slate-800">{selectedFeedback.name}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-1"><AtSign className="w-3.5 h-3.5" /> Email</div>
                  <a href={`mailto:${selectedFeedback.email}`} className="font-semibold text-blue-600 hover:underline">{selectedFeedback.email}</a>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  <Calendar className="w-3.5 h-3.5" /> Received On
                </div>
                <p className="text-sm font-medium text-slate-600 bg-slate-50 inline-block px-3 py-1.5 rounded-lg border border-slate-100">
                  {formatDate(selectedFeedback.createdAt)}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Message Content</h3>
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedFeedback.message}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setSelectedFeedback(null)}
                className="bg-slate-900 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Feedback</h1>
        <p className="text-sm text-slate-500 mt-1">Review and manage messages sent from the public storefront.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Status</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Sender</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Message Preview</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Date</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><div className="w-8 h-6 bg-slate-200 animate-pulse rounded-full" /></td>
                    <td className="px-6 py-4">
                      <div className="w-32 h-4 bg-slate-200 animate-pulse rounded mb-1" />
                      <div className="w-40 h-3 bg-slate-100 animate-pulse rounded" />
                    </td>
                    <td className="px-6 py-4"><div className="w-64 h-4 bg-slate-200 animate-pulse rounded" /></td>
                    <td className="px-6 py-4"><div className="w-24 h-4 bg-slate-200 animate-pulse rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="w-16 h-8 bg-slate-200 animate-pulse rounded ml-auto" /></td>
                  </tr>
                ))
              ) : sortedFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                    No feedback messages found.
                  </td>
                </tr>
              ) : (
                sortedFeedbacks.map((fb: any) => (
                  <tr
                    key={fb.id}
                    onClick={() => handleView(fb)}
                    className={`group cursor-pointer transition-colors hover:bg-slate-50 ${!fb.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    <td className="px-6 py-4">
                      {fb.isRead ? (
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-400" title="Read">
                          <MailOpen className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 relative" title="Unread">
                          <Mail className="w-4 h-4" />
                          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-blue-600 border-2 border-white rounded-full"></span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className={`font-semibold ${!fb.isRead ? 'text-slate-900' : 'text-slate-700'}`}>{fb.name}</p>
                      <p className="text-xs text-slate-500">{fb.email}</p>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate">
                      <p className={`truncate ${!fb.isRead ? 'font-medium text-slate-800' : 'text-slate-500'}`}>
                        {fb.message}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {formatDate(fb.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleView(fb); }}
                          className="p-2 text-slate-400 hover:text-tcolor hover:bg-orange-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(fb.id, e)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}