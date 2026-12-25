# APK website continuation — 2026-12-25

## Publication update

The Owner subsequently approved `awootwootwo/barkada-budget-prototype` as the repository target and explicitly requested public visibility. The repository is now public. Render service `srv-dcn2rikipgvc73b4gd90` is live at https://barkada-budget-prototype.onrender.com with automatic deployments, Blueprint auto-sync, and previews off. Deployment `dep-dcn2sacipgvc73b4ig1g` serves commit `ec689fbd7cbaf9ab1e4ae7db46d8361c461c070d`.

The initial build correctly rejected Git-normalized line endings. Added `.gitattributes` with `public/** -text` and restored the two demo files' exact reviewed bytes. Independent reviewer `/root/publish_review` verified a fresh checkout and all eight live HTTPS assets against manifest sizes and hashes. The APK returns 5,051,153 bytes, the expected checksum, Android package MIME type and attachment filename. Eight private/configuration paths return 404. Unauthenticated GitHub repository access returns 200. No unrelated service was changed and no paid service or billing setting was added.

Direct APK: https://barkada-budget-prototype.onrender.com/downloads/barkada-budget-0.1.0-test.apk . Browser access remains unavailable, so rendered desktop/mobile checks and Android device installation remain unverified. The preparation record below is historical and its former publication blockers are resolved by this update.

Status: local preparation and independent implementation review complete. Public deployment and rendered desktop/mobile validation remain incomplete.

## Scope and assignments

The Owner's current EXECUTE instruction authorizes completing and locally validating the existing APK download website. It does not authorize repository upload, public release, paid services, or live hosting changes. Main Manager performed Frontend Developer and DevOps Engineer work sequentially. Actual independent agent `/root/website_review` acted as QA Engineer / Code Reviewer and made no implementation changes.

## Changes

- `public/index.html`: APK download is the primary action; browser demo is secondary; installation guide links to the checksum file.
- `../scripts/prepare-deployment.cjs`: reproduces the download-first page and checksum link, normalizing source line endings.
- `manifest.json`: regenerated landing-page byte count and hash; APK unchanged.
- `preview.cjs`: localhost-only, manifest-allowlisted package preview on port 4174; verifies the package before serving it.
- `README.md`: preview and regeneration instructions.

## Actual validation

`node deployment/verify.cjs` passed. Independent reviewer verified all eight public files over local HTTP with exact manifest bytes and hashes, successful landing/demo routes, HEAD lengths and empty bodies, APK MIME type and attachment filename, rejected POST requests, and 404 responses for eight private/configuration/traversal paths. APK signature verification passed (v2, Android Debug signer); metadata matches version 0.1.0-test, minimum API 26, target API 35. APK size is 5,051,153 bytes and SHA-256 is `64f679a659e211d046ac9ea282a99b7e8b8a9cbf771d7bd3a2bdf76f1e445058`.

Reviewer found no blocking implementation defect. Responsive CSS received static review only. Browser access host and native computer-use pipe were unavailable; desktop/mobile rendering was not verified. No Android device installation or behavior test was performed.

## Hosting and outstanding decisions

Owner confirmed read-only checks in Render My Workspace (`tea-d9ss4uu7bikc73a5ikpg`). Service listing returned only unrelated `tmwc-youth-services`; it was not changed. No Barkada Budget public URL was established. Local preview `http://127.0.0.1:4174` is not internet accessible.

Existing proposal targets private GitHub repository `Ashby-Gwen/barkada-budget-prototype` and new Render static site `barkada-budget-prototype`, serving only `public/`, automatic deploys off. Current GitHub CLI identity was checked and is `awootwootwo`; access under the intended owner must be resolved before upload. No repository or hosting mutation was performed.

Specific Owner approval is still required for repository creation/upload and public distribution of the debug-signed, device-unverified test APK. Preserve the no-charge constraint and verify available hosting allowance before deployment. Public copies cannot be recalled; suspending the new site can stop future downloads. After authorized publication, verify actual HTTPS page/assets/APK bytes and private-path 404s before reporting a public URL as working.
