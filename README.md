# Barkada Budget 0.2.1-test

Static download site and personal budgeting browser interface. Public site: https://barkada-budget-prototype.onrender.com . Browser app: `/demo/`.

The personal interface saves accounts, expenses and Income locally. Financial rules remain PHP integer centavos, explicit opening balances, no overdrafts, and a selected receiving account for Income. Barkada remains an isolated synthetic placeholder. No login, sync, cloud backup or wallet connections.

In Personal, Check for updates checks public version metadata without sending account or transaction data. A newer browser interface offers an explicit reload; Android offers the download guide. Existing 0.1/0.2 APK users need to download 0.2.1 manually once to get the new checker. Android uses the same signing identity and app ID. Install over the existing app; uninstalling removes its local records.

## Release

APK: `/downloads/barkada-budget-0.2.1-test.apk`, version code 3, Android 8+. Debug-signed, device-unverified test build. Previous APKs remain available. Size/checksum are in `release.json` and public `downloads/SHA256SUMS.txt`. Owner explicitly approved public distribution with this limitation.

Run `node verify.cjs` to verify the 13 public files and hashes; `node preview.cjs` for local preview. Render build command: `node verify.cjs`; publish path: `./public`. Auto-deploy remains off. Deploy this dedicated repository only, never the full development workspace.

## Validation limits

See `VALIDATION.md`. Public deployment does not establish Android installation, native networking or data-preserving upgrade correctness.
