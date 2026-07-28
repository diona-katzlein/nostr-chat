# RELEASE.md - Release Management Policy & Checklist

Dokumen ini menjelaskan alur kerja rilis dan panduan penerapan (*deployment*) aplikasi NOSTR Chat.

## Release Process Overview
1. **Branching Model**:
   - `main`: Production-ready releases.
   - `develop`: Development integration.
2. **Version Tagging**: Mengikuti aturan Semantic Versioning (`MAJOR.MINOR.PATCH`).

## Pre-Release Checklist
- [ ] Pastikan tidak ada `nsec` atau secret lain yang di-hardcode di kode.
- [ ] Verifikasi kepatuhan ISO 27001 & OWASP Top 10 sesuai `SECURITY.md`.
- [ ] Jalankan pengujian sintaksis Node.js (`npm test` atau `node server.js`).
- [ ] Perbarui `CHANGELOGS.md` dengan entri versi baru.
- [ ] Pastikan relay default (`wss://relay.damus.io`, dll.) dapat dijangkau.

## Production Deployment Steps
1. Clone repositori ke node server.
2. Install dependensi: `npm install --production`.
3. Set variabel lingkungan: `PORT=3000 NODE_ENV=production`.
4. Jalankan aplikasi menggunakan process manager seperti PM2 atau Docker:
   ```bash
   pm2 start server.js --name nostr-chat
   ```
