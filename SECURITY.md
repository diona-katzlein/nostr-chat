# SECURITY.md - Security Policy & ISO / OWASP Compliance Standard

Sistem **NOSTR Community E2E Chat** dirancang dengan standar keamanan tingkat tinggi (*Security-by-Design*) untuk melindungi kerahasiaan (*confidentiality*), integritas (*integrity*), dan ketersediaan (*availability*) data pengguna tanpa mengandalkan otoritas terpusat.

---

## 1. Compliance Standard: ISO/IEC 27001 & ISO/IEC 27002

Aplikasi ini menerapkan kontrol keamanan sesuai kerangka kerja **ISO/IEC 27001:2022** dan panduan kontrol **ISO/IEC 27002:2022**:

| ISO 27002 Control Domain | Implementasi Sistem |
| :--- | :--- |
| **A.5 Organizational Controls** | Kebijakan *Zero Server Storage*. Server Express tidak menyimpan data pribadi (*PII*) atau pesan obrolan. |
| **A.8.5 Secure Authentication** | Autentikasi berbasis Kriptografi Asimetris Schnorr (`secp256k1`). Tidak ada mekanisme password berbasis server yang rentan *brute force*. |
| **A.8.10 Information Deletion** | Pesan dihapus sesuai event Kind 5 Nostr (NIP-09 deletion request) yang ditandatangani oleh pemegang kunci privat asli. |
| **A.8.24 Use of Cryptography** | Seluruh komunikasi obrolan langsung (Direct Message) dienkripsi E2E menggunakan ECDH shared key derivation + AES-CBC (NIP-04 / NIP-17). Kunci privat `nsec` tidak pernah keluar dari klien (*Client-Side Only Cryptography*). |

---

## 2. Compliance Standard: OWASP Top 10 (2021) Mitigation

Sistem ini memitigasi 10 risiko keamanan teratas OWASP sebagai berikut:

### A01:2021 - Broken Access Control
- **Mitigasi**: Kunci privat (`nsec`) dan tanda tangan digital (*Schnorr Signature*) memverifikasi hak kepemilikan pesan. Tanpa kunci privat yang sah, pesan tidak dapat dipublikasikan atau dienkripsi atas nama user lain.

### A02:2021 - Cryptographic Failures
- **Mitigasi**: Menggunakan kurva `secp256k1` berstandar industri Bitcoin/Nostr. Penanganan enkripsi E2E dilakukan pada browser pengguna (Web Crypto API). `nsec` tidak dikirim melalui HTTP request ke Express backend.

### A03:2021 - Injection (XSS & Command Injection)
- **Mitigasi**: Seluruh konten pesan dari event Nostr difilter dan di-escape menggunakan fungsi sanitasi DOM (`DOMPurify` / Text Node escaping) sebelum dirender ke dalam HTML EJS view untuk mencegah Cross-Site Scripting (XSS).

### A04:2021 - Insecure Design
- **Mitigasi**: Arsitektur *Zero Admin & Zero Operator*. Tidak ada akun administrator yang memiliki hak istimewa (*privilege escalation*) untuk mengintip pesan terenkripsi atau memblokir pengguna secara terpusat.

### A05:2021 - Security Misconfiguration
- **Mitigasi**: Express dikonfigurasi dengan HTTP Security Headers standar (X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy: no-referrer).

### A06:2021 - Vulnerable and Outdated Components
- **Mitigasi**: Pustaka Node.js yang digunakan diminimalkan dan diperbarui secara berkala melalui audit dependensi (`npm audit`).

### A07:2021 - Identification and Authentication Failures
- **Mitigasi**: Menggunakan format standar `bech32` NIP-19 (`npub1...` / `nsec1...`) dan mendukung penyedia kunci independen NIP-07 (Alby/nos2x) untuk menghindari pengisian manual `nsec`.

### A08:2021 - Software and Data Integrity Failures
- **Mitigasi**: Setiap event Nostr dipastikan integritasnya dengan melakukan verifikasi Hash Event ID (SHA-256) dan Tanda Tangan Digital Schnorr sebelum diterima oleh klien.

### A09:2021 - Security Logging and Monitoring Failures
- **Mitigasi**: Logging pada Express backend tidak memasukkan data sensitif, IP address pengguna, atau payload obrolan.

### A10:2021 - Server-Side Request Forgery (SSRF)
- **Mitigasi**: Backend Express tidak melakukan proxy fetching request acak ke URL luar. WebSocket dibuka langsung dari klien browser ke Relay list pilihan klien.

---

## Reporting Vulnerabilities
Jika Anda menemukan celah keamanan dalam repositori ini, silakan sampaikan laporan kepada komunitas melalui mekanisme publikasi Nostr encrypted DM ke kunci publik pengembang utama.
