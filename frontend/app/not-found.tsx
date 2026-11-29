import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4">
      <h2 className="text-6xl font-bold text-slate-900 mb-4">404</h2>
      <p className="text-xl text-slate-600 mb-8">Oops! The page you're looking for doesn't exist.</p>

      <Link
        href="/"
        className="px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
      >
        Return Home
      </Link>
    </div>
  );
}