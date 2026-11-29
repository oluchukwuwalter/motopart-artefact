"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

// This internal component does the actual work
function SearchParamsWrapper() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
   
  return (
    <div>
      {/* Your actual reset password form goes here */}
      <p>Resetting password for token: {token}</p>
    </div>
  );
}

// This is the component you export to your page
export default function ResetPasswordForm() {
  return (
    <Suspense fallback={<div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>}>
      <SearchParamsWrapper />
    </Suspense>
  );
}