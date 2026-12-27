import Link from "next/link";

export default function Home() {
  return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">

        <div className="text-center space-y-6">

          <h1 className="text-6xl font-bold tracking-tight">
            DocuPulse AI
          </h1>

          <p className="text-zinc-400">
            Hybrid RAG and Automated Evaluation Platform
          </p>

          <div className="flex justify-center gap-4">

            <Link
                href="/sign-in"
                className="border border-zinc-700 px-6 py-3 rounded-lg"
            >
              Sign In
            </Link>

            <Link
                href="/sign-up"
                className="bg-white text-black px-6 py-3 rounded-lg"
            >
              Get Started
            </Link>

            <Link
                href="/dashboard"
                className="bg-blue-600 px-6 py-3 rounded-lg"
            >
              Dashboard
            </Link>

          </div>

        </div>

      </main>
  );
}