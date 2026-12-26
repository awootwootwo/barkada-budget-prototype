# 0.2.1-test validation

Owner approved publication to this repository and the existing Render static site, including the device-unverified APK, on 2026-12-27 (Asia/Manila).

Before publication: 13-file package/hash verification; 53 ledger assertions; simulated UI integration; version ordering/schema/error tests; local HTTP routes/MIME/cache/private-path checks; APK byte/hash and signature verification; offline Android build/lint. Independent review completed with no blocking findings.

APK SHA-256: `493c9379bd6599f78ee5e50cc12489fdb335b3bf7975a1f6dacae721913d1e7f`. Size 5,042,488 bytes. Same signer as preceding APK; code 3. INTERNET permission supports a fixed HTTPS version check only; general WebView network access remains blocked. No financial data is transmitted by the check.

Not performed: rendered-browser inspection (automation host unavailable), Android device installation, native network integration or data-preserving upgrade test. Debug-signed test release, not device-certified.

Publication success must additionally be verified against the intended commit and live HTTPS resources. Earlier live commit: ec689fbd7cbaf9ab1e4ae7db46d8361c461c070d; preceding repository head: de45673d89f611cb7897ff82c424b30b0683962e. A rollback can restore web content but cannot recall downloaded APKs.
