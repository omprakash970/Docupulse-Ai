"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useApi } from "@/lib/api";

interface KnowledgeBase {
    id: string;
    name: string;
    description: string | null;
    _count: {
        documents: number;
    };
}

interface KnowledgeBaseResponse {
    success: boolean;
    data: KnowledgeBase[];
}

export default function Dashboard() {

    const { user, isLoaded, isSignedIn } = useUser();
    const { api } = useApi();

    const [knowledgeBases, setKnowledgeBases] =
        useState<KnowledgeBase[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;

        let active = true;

        async function loadKnowledgeBases() {
            try {
                setLoading(true);
                setError("");

                const response =
                    await api<KnowledgeBaseResponse>(
                        "/knowledge-bases"
                    );

                if (active) {
                    setKnowledgeBases(response.data);
                }

            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Something went wrong"
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadKnowledgeBases();

        return () => {
            active = false;
        };

    }, [api, isLoaded, isSignedIn, user?.id]);

    if (!isLoaded || !isSignedIn) {
        return <p>Loading...</p>;
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-white p-8">

            <header className="flex justify-between items-center border-b border-zinc-800 pb-6">

                <h1 className="text-2xl font-bold">
                    DocuPulse AI
                </h1>

                <UserButton />

            </header>

            <section className="mt-10">

                <h2 className="text-3xl font-semibold">
                    Welcome, {user.firstName || "Developer"}
                </h2>

                <p className="text-zinc-400 mt-2">
                    {user.primaryEmailAddress?.emailAddress}
                </p>

            </section>

            <section className="mt-12">

                <h2 className="text-xl font-semibold mb-6">
                    Your Knowledge Bases
                </h2>

                {loading && <p>Loading knowledge bases...</p>}

                {error && (
                    <p className="text-red-400">{error}</p>
                )}

                {!loading && !error &&
                    knowledgeBases.length === 0 && (
                        <p className="text-zinc-400">
                            No knowledge bases found.
                        </p>
                    )
                }

                <div className="grid gap-5 md:grid-cols-3">

                    {knowledgeBases.map((kb) => (
                        <article
                            key={kb.id}
                            className="rounded-xl border border-zinc-800 bg-zinc-900 p-6"
                        >
                            <h3 className="text-lg font-semibold">
                                {kb.name}
                            </h3>

                            <p className="text-zinc-400 mt-2">
                                {kb.description}
                            </p>

                            <p className="text-blue-400 mt-4">
                                {kb._count.documents} documents
                            </p>
                        </article>
                    ))}

                </div>

            </section>

        </main>
    );
}