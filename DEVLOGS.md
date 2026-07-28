# DEVLOGS.md - Development Log

## [2026-07-28] Initial Architecture & Foundation Setup

### Objective
Membangun sistem obrolan berbasis protokol NOSTR terdesentralisasi tanpa admin/operator menggunakan stack Node.js, Express, dan EJS templates.

### Engineering Decisions & Implementation Notes
1. **Decoupled Client Architecture**:
   - Backend Express menyajikan UI EJS tanpa menyimpan state sensitif atau pesan pengguna.
   - Semua koneksi WebSocket obrolan dibuka langsung oleh JavaScript browser ke relay Nostr terdesentralisasi.
2. **Key Security Assurance**:
   - Kunci privat (`nsec`) tidak dikirimkan melalui HTTP POST ke server. Seluruh enkripsi dan pembuatan kunci dilakukan client-side via Web Crypto API dan pustaka Nostr Client JS.
3. **UI/UX Aesthetics**:
   - Dibuat antarmuka futuristik dengan gaya *Glassmorphism Dark Mode*, palet warna neon indigo/violet, animasi halus, serta layout responsif.

### Next Improvements
- Integrasi NIP-17 (Private Direct Messages v2 dengan Sealed Sender).
- Integrasi NIP-57 (Zaps/Lightning Network tipping).
