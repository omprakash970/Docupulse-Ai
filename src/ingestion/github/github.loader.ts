import { githubClient } from "./github.client.js";

import {
    parseGitHubUrl,
    isSupportedFile
} from "./github.utils.js";

import type {
    GitHubFile,
    GitHubImportResult
} from "./github.types.js";

import { normalizeText } from
        "../utils/normalize-text.js";

const MAX_FILES = 15;

const MAX_FILE_SIZE = 150 * 1024;

export const loadGitHubRepository = async (
    repositoryUrl: string
): Promise<GitHubImportResult> => {

    const { owner, repo } = parseGitHubUrl(
        repositoryUrl
    );

    // Get repository information
    const repository = await githubClient.repos.get({
        owner,
        repo
    });

    const branch = repository.data.default_branch;

    // Resolve the current commit
    const commit = await githubClient.repos.getCommit({
        owner,
        repo,
        ref: branch
    });

    const commitSha = commit.data.sha;

    // Retrieve repository tree
    const tree = await githubClient.git.getTree({
        owner,
        repo,
        tree_sha: commit.data.commit.tree.sha,
        recursive: "1"
    });

    if (tree.data.truncated) {
        throw new Error(
            "Repository tree exceeds supported size"
        );
    }

    // Filter unnecessary files
    const eligibleFiles = tree.data.tree.filter(
        item =>
            item.type === "blob" &&
            item.mode !== "120000" &&
            item.path &&
            item.sha &&
            item.size !== undefined &&
            item.size > 0 &&
            item.size <= MAX_FILE_SIZE &&
            isSupportedFile(item.path)
    );

    // Prioritize documentation
    eligibleFiles.sort((a, b) => {
        const priority = (file: string) =>
            /(^|\/)readme\.md$/i.test(file)
                ? 0
                : file.endsWith(".md")
                    ? 1
                    : 2;

        return priority(a.path!) - priority(b.path!);
    });

    const selectedFiles = eligibleFiles.slice(
        0,
        MAX_FILES
    );

    const files: GitHubFile[] = [];

    // Download file contents
    for (const item of selectedFiles) {

        const response = await githubClient.git.getBlob({
            owner,
            repo,
            file_sha: item.sha!
        });

        if (response.data.encoding !== "base64") {
            continue;
        }

        const buffer = Buffer.from(
            response.data.content,
            "base64"
        );

        if (buffer.includes(0)) {
            continue;
        }

        let rawContent: string;

        try {
            rawContent = new TextDecoder("utf-8", {
                fatal: true
            }).decode(buffer);
        } catch {
            continue;
        }

        const content = normalizeText(rawContent);

        if (!content) {
            continue;
        }

        const encodedPath = item.path!
            .split("/")
            .map(encodeURIComponent)
            .join("/");

        files.push({
            path: item.path!,
            content,
            size: buffer.length,

            sourceUrl:
                `https://github.com/${owner}/${repo}` +
                `/blob/${commitSha}/${encodedPath}`,

            commitSha,
            blobSha: item.sha!
        });
    }

    return {
        repository: `${owner}/${repo}`,
        branch,
        commitSha,
        files,
        eligibleFiles: eligibleFiles.length,
        skippedFiles: eligibleFiles.length - files.length
    };
};