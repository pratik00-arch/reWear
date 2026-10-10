# GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` checks that `index.html` is non-empty and contains the expected HTML document, title, and home page before building and publishing it to GitHub Pages. These checks run on pushes and pull requests to `main` or `master`; pull requests build the site artifact without deploying it. You can also start a deployment from the Actions tab with **Run workflow**.

## One-time setup

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` or `master`, or manually run **Deploy static site to GitHub Pages** from the **Actions** tab.

The deployed artifact contains only `index.html`; other repository files are not published.
