import { loadGitHubRepository } from
        "../src/ingestion/github/github.loader.js";

async function main() {

    const repositoryUrl =
        "https://github.com/expressjs/express";

    const start = performance.now();

    const result = await loadGitHubRepository(
        repositoryUrl
    );

    const end = performance.now();

    console.log("==============================");

    console.log("Repository:", result.repository);

    console.log("Branch:", result.branch);

    console.log("Commit:", result.commitSha);

    console.log("Eligible files:", result.eligibleFiles);

    console.log("Imported files:", result.files.length);

    console.log("Skipped eligible files:", result.skippedFiles);

    console.log(
        "Execution time:",
        (end - start).toFixed(2),
        "ms"
    );

    console.log("==============================");

    console.table(
        result.files.map(file => ({
            path: file.path,
            size: file.size,
            characters: file.content.length
        }))
    );

    const firstFile = result.files[0];

    if (firstFile) {
        console.log("Source URL:", firstFile.sourceUrl);

        console.log("Content preview:");

        console.log(
            firstFile.content.slice(0, 500)
        );
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});