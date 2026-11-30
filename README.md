# taruo.github.io

Public project directory and XML sitemap. Only repositories returned by the unauthenticated public GitHub API with explicit `public` visibility are included. The sitemap contains this site's root and reachable HTML project Pages roots, not github.com repository URLs. No private repository metadata or credentials are used. Project descriptions are curated from public README files where available.

## Build

`node scripts/build.mjs _site` (Node.js 22+). The Google site verification file is preserved in deployments. Temporary GitHub API/Pages errors abort the build rather than publish incomplete data. A project changed to private is removed from the live directory on the next successful deployment; prior public Git history is not erased.

## Deployment

Settings → Pages → Source: GitHub Actions. The workflow builds and deploys daily, on pushes to main and on manual dispatch. The root static files are an initial snapshot for branch-based publishing. The generated artifact is authoritative after switching to Actions. Submit `https://taruo.github.io/sitemap.xml` in Google Search Console. A sitemap does not guarantee indexing.
