import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-gray-50">
      <span className="text-6xl mb-6">🌿</span>
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-500">This page does not exist</p>
      <Link
        href="/"
        className="mt-6 rounded-2xl bg-brand-600 px-6 py-3 text-white font-semibold hover:bg-brand-700 transition-colors"
      >
        Go Home
      </Link>
    </div>
  );
}
