# Barkada Budget static deployment package

Status: published on Render on 2026-12-25. Website: https://barkada-budget-prototype.onrender.com . The repository is public at https://github.com/awootwootwo/barkada-budget-prototype by specific Owner approval. The APK remains a debug-signed, device-unverified test build.

## Local preview

Run `node deployment/preview.cjs` from the workspace root, then open `http://127.0.0.1:4174`. The preview verifies the package before starting and serves only manifest-listed public files. The APK download is the primary action; a checksum-file link is included in the installation guide. Stop with Ctrl+C. This address is accessible only on this computer and is not a public download link.

To regenerate the package after source changes, run `node scripts/prepare-deployment.cjs`, then `node deployment/verify.cjs`. The preparation script retains the public page's download-first layout and installation links.

## Repository layout

Upload **the contents of this deployment directory as the root of a dedicated repository**. Do not upload the enclosing Gwen 4 workspace. Approved public repository: `awootwootwo/barkada-budget-prototype`, branch `main`.

`render.yaml` is JSON-formatted YAML. It assumes `verify.cjs`, `manifest.json`, and `public/` are at the repository root. Build command: `node verify.cjs`. Publish path: `./public`. No rootDir is needed for this layout. Do not reuse this configuration at the root of the full development workspace.

Only eight allowlisted website/demo/APK/checksum files inside `public/` are served. The manifest and verification/configuration files remain outside the publish directory. There are no secrets, signing keys, toolchains, project requirements, Android source, or real financial records in this package.

## Routes

- `/`: download landing and installation/testing instructions.
- `/demo/`: working browser prototype; hash navigation needs no catch-all rewrite.
- `/downloads/barkada-budget-0.1.0-test.apk`: independently reviewed debug-signed APK, 5,051,153 bytes.
- `/downloads/SHA256SUMS.txt`: expected SHA-256.

The APK is for testing and has not been installed on a test device. There is no login, saved budget, synchronization, or real money movement.

## Configuration and verification

Run `node verify.cjs` from this directory. It checks the exact public allowlist, byte sizes, hashes, HTML links, warning labels, and static-only publish configuration. It does not call Render, establish billing eligibility, or validate a live HTTPS deployment.

The Render service is `barkada-budget-prototype`, static runtime, automatic deployments off, no custom domain, no paid compute, no database and no dependency installation. Its assigned HTTPS hostname is `barkada-budget-prototype.onrender.com`.

The `headers` settings are part of the Blueprint. Use the reviewed Blueprint or configure equivalent headers in the Dashboard; the simple MCP create_static_site tool cannot express all these header settings. Review any Render Blueprint plan before applying it. Disable automatic Blueprint sync as well as service auto-deploys.

## Publishing gates

Owner must specifically approve the exact repository upload and public deployment before either occurs. Verify the selected workspace, available free usage and no-payment-method status. No plan upgrade, payment method, paid service or spending increase is authorized. Account billing status was reported by the Owner, not independently retrieved through tools.

Once authorized and deployed, verify HTTPS `/`, `/demo/`, CSS/JS/logo, APK response headers and actual download hash. Private/configuration paths must return 404. A Render deploy status alone is insufficient.

## Rollback

Suspend the new static site to stop serving it; resume only when authorized. For later versions, restore the last approved deployment/commit and recheck it. Initial deployment has no earlier live version to restore. Taking a site offline cannot recall APKs already downloaded or copied by others.
