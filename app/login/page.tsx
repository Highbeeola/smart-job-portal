// src/app/login/page.tsx
import { login, signup } from "./actions";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { message: string };
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-white p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-center text-gray-900">
          Smart Job Portal
        </h2>
        <p className="text-sm text-center text-gray-500 mb-4">
          Sign in or create an account to continue
        </p>

        {/* Error Message Display */}
        {searchParams?.message && (
          <p className="bg-red-100 text-red-700 p-3 rounded-md text-sm text-center">
            {searchParams.message}
          </p>
        )}

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="student@university.edu"
            required
            className="rounded-md border p-2 focus:ring-2 focus:ring-blue-600 outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="password"
            className="text-sm font-medium text-gray-700"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            required
            className="rounded-md border p-2 focus:ring-2 focus:ring-blue-600 outline-none"
          />
        </div>

        <div className="flex gap-4 mt-4">
          <button
            formAction={login}
            className="flex-1 rounded-md bg-blue-600 p-2 text-white hover:bg-blue-700 transition"
          >
            Log In
          </button>
          <button
            formAction={signup}
            className="flex-1 rounded-md border border-blue-600 p-2 text-blue-600 hover:bg-blue-50 transition"
          >
            Sign Up
          </button>
        </div>
      </form>
    </div>
  );
}
