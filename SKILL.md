# SKILL.md - Developer & Agent Skills Specification

Dokumen ini memuat daftar kompetensi, keahlian teknik, dan standar yang wajib dipenuhi oleh developer maupun AI Agents yang bekerja pada repositori ini.

## Core Required Competencies

### 1. Nostr Cryptography & Protocol Mechanics
- Pemahaman mendalam mengenai kurva elliptic `secp256k1` dan format Schnorr signatures (BIP-340).
- Penguasaan format kunci `bech32` (`nsec` / `npub` / `nevent` / `nprofile`) sesuai NIP-19.
- Pemodelan event Nostr (id, pubkey, created_at, kind, tags, content, sig).

### 2. Frontend Engineering (Modern UI/UX)
- Penguasaan Vanilla CSS3 tingkat lanjut (Glassmorphism, Flexbox/Grid, CSS Custom Variables, Animations).
- Penguasaan EJS (Embedded JavaScript) templating, partials, dan layout structure.
- Penguasaan WebSocket client-side lifecycle management (auto-reconnect, subscription filters, EOSE handling).

### 3. Node.js & Express Architecture
- Pengelolaan Express routing, static asset serving, dan HTTP header security (Helmet headers, CSP).
- Penanganan error graceful shutdown dan zero-dependency backend state storage.

### 4. Security & Compliance
- Penerapan aturan ISO 27001 (Information Security Management) & ISO 27002 (Security Controls).
- Mitigasi OWASP Top 10 (XSS prevention, CSRF immunity via no-cookies design, Secure key storage).
