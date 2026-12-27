import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
    return (
        <main className="min-h-screen flex items-center justify-center bg-zinc-950">
            <Suspense fallback={<p className="text-white" role="status">Loading sign-up...</p>}>
                <SignUp />
            </Suspense>
        </main>
    );
}