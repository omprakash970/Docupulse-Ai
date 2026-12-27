import { Octokit } from "@octokit/rest";

export const githubClient = new Octokit({
    userAgent: "DocuPulse-AI",

    request: {
        timeout: 15000
    }
});