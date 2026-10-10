# GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` runs the application tests in `tests/site.test.js` on pushes and pull requests to `main` or `master`. The tests cover listing display and filtering, login/logout, and signup. The site is built and deployed only after the tests pass; pull requests run the tests and build the artifact but do not deploy. You can also start the workflow from the Actions tab with **Run workflow**.

## One-time setup

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` or `master`, or manually run **Deploy static site to GitHub Pages** from the **Actions** tab.

The deployed artifact contains only `index.html`; other repository files are not published.
