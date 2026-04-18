// app/page.tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl text-center space-y-6">
        <h1 className="text-5xl font-extrabold text-blue-600 tracking-tight">
          Smart Job Portal
        </h1>

        <p className="text-xl text-gray-600">
          AI-powered interview preparation, CV analysis, and skill gap detection
          to boost your employability.
        </p>

        <div className="flex items-center justify-center gap-4 pt-4">
          <Link
            href="/login"
            className="rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 transition shadow-md"
          >
            Candidate Login
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-white border-2 border-blue-600 px-6 py-3 text-blue-600 font-medium hover:bg-blue-50 transition"
          >
            Employer Access
          </Link>
        </div>
      </div>
    </div>
  );
}
