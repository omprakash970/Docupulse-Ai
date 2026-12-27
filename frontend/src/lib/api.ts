import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function useApi() {
    const { getToken } = useAuth();

    const api = useCallback(
        async <T>(
            endpoint: string,
            options: RequestInit = {}
        ): Promise<T> => {

            const token = await getToken();

            if (!token) {
                throw new Error("User is not authenticated");
            }

            const headers = new Headers(options.headers);

            headers.set(
                "Authorization",
                `Bearer ${token}`
            );

            if (
                options.body &&
                !(options.body instanceof FormData)
            ) {
                headers.set(
                    "Content-Type",
                    "application/json"
                );
            }

            const response = await fetch(
                `${API_URL}${endpoint}`,
                {
                    ...options,
                    headers
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "API request failed"
                );
            }

            return data as T;
        },
        [getToken]
    );

    return { api };
}