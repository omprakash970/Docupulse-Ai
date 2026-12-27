export interface GitHubRepository {
    owner: string;
    repo: string;
}

export interface GitHubFile {
    path: string;
    content: string;
    size: number;
    sourceUrl: string;
    commitSha: string;
    blobSha: string;
}

export interface GitHubImportResult {
    repository: string;
    branch: string;
    commitSha: string;
    files: GitHubFile[];
    eligibleFiles: number;
    skippedFiles: number;
}