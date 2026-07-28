# ⚡ NOSTR Community E2E Chat System

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Protocol: Nostr](https://img.shields.io/badge/Protocol-NOSTR-cyan.svg)](https://nostr.com)
[![Compliance: ISO 27001 & OWASP](https://img.shields.io/badge/Compliance-ISO%2027001%20%7C%20OWASP%20Top%2010-green.svg)](SECURITY.md)

Sistem obrolan terdesentralisasi berbasis protokol **NOSTR** menggunakan Node.js, Express, dan EJS templates dengan prinsip **Zero Admin, Zero Operator, 100% Komunitas Mandiri**.

![NOSTR Logo](public/images/logo.jpg)

---

## 🌟 Fitur Utama

1. **Terdesentralisasi & Tanpa Admin**: Obrolan berjalan 100% dari browser pengguna langsung ke Nostr Relays via WebSockets (`wss://...`).
2. **Manajemen Identitas Masking**: 
   - Masking kunci publik/privat (`npub1...••••••••`) dengan tombol **Icon Mata** (`👁️`) untuk toggle masking.
   - Buat kunci instan baru di sistem atau impor `nsec`/`npub` sendiri.
   - Dukungan penuh ekstensi browser NIP-07 (Alby, nos2x).
3. **Saluran Komunitas Terbuka**:
   - Saluran bawaan (`#global`, `#indonesia`, `#crypto`, `#dev`, `#nostr`, `#bitcoin`, `#technology`, `#art`, `#gaming`, `#music`).
   - Fitur **Tambah Saluran Sendiri** secara bebas.
4. **Multi Relay & Custom Relay Input**:
   - Menghubungkan ke multiple relay terpercaya secara langsung.
   - Fitur **Tambah Relay WebSocket Sendiri** (`wss://relay-anda.com`).
5. **Fitur Penerjemah Pesan (Inline Translate)**:
   - Setiap pesan obrolan dilengkapi tombol **🌐 Terjemahkan** real-time.
6. **Keamanan Berstandar Tinggi**:
   - Mematuhi standar **ISO 27001**, **ISO 27002**, dan mitigasi **OWASP Top 10** (dokumentasi lengkap di [`SECURITY.md`](SECURITY.md)).

---

## 🚀 Panduan Instalasi & Memulai

### Prasyarat
- Node.js (v18.x atau versi terbaru)
- npm

### 1. Clone & Install Dependensi
```bash
git clone https://github.com/diona-katzlein/nostr-chat.git
cd nostr-chat
npm install
```

### 2. Jalankan Server
```bash
npm start
```
Buka browser Anda di `http://localhost:3000`.

---

## 📚 Dokumentasi System

| Dokumentasi | Deskripsi |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Pedoman operasional Multi-Agent & Subagent |
| [`MEMORY.md`](MEMORY.md) | Context persistent memory & arsitektur sistem |
| [`SECURITY.md`](SECURITY.md) | Keamanan berstandar **ISO 27001**, **ISO 27002**, & **OWASP Top 10** |
| [`TECH.md`](TECH.md) | Spesifikasi arsitektur Nostr NIP-01, NIP-04, NIP-07, NIP-19, NIP-51 |
| [`USERS.md`](USERS.md) | Panduan pengguna identitas & tata kelola komunitas |
| [`CHANGELOGS.md`](CHANGELOGS.md) | Log versi dan riwayat rilis |
| [`DEVLOGS.md`](DEVLOGS.md) | Catatan pengembangan & engineering decisions |
| [`RELEASE.md`](RELEASE.md) | Prosedur rilis dan checklist produksi |
| [`SKILL.md`](SKILL.md) | Standar kapabilitas & kompetensi sistem |
| [`TEMPLATE.md`](TEMPLATE.md) | Templat komponen EJS & CSS |

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi open source [MIT License](LICENSE).
