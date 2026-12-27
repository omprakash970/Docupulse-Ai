import path from "node:path";

import type {
    GitHubRepository
} from "./github.types.js";

const allowedExtensions = new Set([
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".py",
    ".java",
    ".cpp",
    ".c",
    ".cs",
    ".go",
    ".md",
    ".txt",
    ".sql",
    ".prisma"
]);

const ignoredDirectories = new Set([
    "node_modules",
    "dist",
    "build",
    "coverage",
    "vendor",
    ".git",
    ".next",
    "generated",
    "target"
]);

export const parseGitHubUrl = (
    input: string
): GitHubRepository => {

    const url = new URL(input);

    if (
        url.protocol !== "https:" ||
        url.hostname !== "github.com" ||
        url.username ||
        url.password ||
        url.port
    ) {
        throw new Error("Invalid GitHub URL");
    }

    const parts = url.pathname
        .split("/")
        .filter(Boolean);

    if (parts.length !== 2) {
        throw new Error("Enter a repository root URL");
    }

    const owner = parts[0]!;
    const repo = parts[1]!.replace(/\.git$/, "");

    if (
        !/^[a-zA-Z0-9-]+$/.test(owner) ||
        !/^[a-zA-Z0-9._-]+$/.test(repo)
    ) {
        throw new Error("Invalid repository name");
    }

    return { owner, repo };
};

export const isSupportedFile = (
    filePath: string
): boolean => {

    const parts = filePath.split("/");

    if (
        parts.some(part =>
            ignoredDirectories.has(part.toLowerCase())
        )
    ) {
        return false;
    }

    const name = path.posix.basename(filePath)
        .toLowerCase();

    if (
        name.endsWith(".min.js") ||
        name.endsWith(".d.ts") ||
        name.startsWith(".")
    ) {
        return false;
    }

    const extension = path.posix.extname(name);

    return allowedExtensions.has(extension);
};