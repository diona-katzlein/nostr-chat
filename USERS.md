# USERS.md - Community Identity & Onboarding Guide

## Prinsip Identitas Pengguna dalam NOSTR

Dalam sistem ini, **tidak ada pendaftaran akun ke server terpusat**, tidak ada username/password yang disimpan di database, dan **tidak ada admin/operator** yang mengontrol akun Anda. Identitas Anda sepenuhnya ditentukan oleh sepasang Kunci Kriptografi (*Cryptographic Key Pair*):

- **Public Key (`npub...`)**: Kunci publik unik Anda yang berfungsi sebagai ID/alamat publik. Siapa saja dapat melihat dan mengirim pesan kepada Anda dengan `npub` ini.
- **Private Key (`nsec...`)**: Kunci rahasia rahasia Anda. Ini digunakan untuk menandatangani pesan (*signing*). **JANGAN PERNAH MEMBAGIKAN `nsec` ANDA KEPADA SIAPAPUN!**

---

## Opsi Penggunaan Identitas

### 1. Membawa Identitas Sendiri (Import `nsec` / `npub` / NIP-07)
Jika Anda sudah memiliki identitas Nostr:
- **Opsi A (Ekstensi NIP-07 - Sangat Direkomendasikan)**: Gunakan ekstensi browser seperti Alby atau nos2x. Sistem akan secara otomatis mendeteksi `window.nostr` tanpa Anda harus memasukkan private key secara manual.
- **Opsi B (Impor `nsec` / `npub`)**: Masukkan string `nsec1...` atau `npub1...` Anda di halaman masuk (*login*).

### 2. Membuat Identitas Baru di Sistem
Jika Anda pengguna baru:
- Klik tombol **"Buat Kunci Nostr Baru"**.
- Sistem akan secara otomatis memunculkan `npub` (publik) dan `nsec` (privat) Anda menggunakan kurva `secp256k1`.
- **Penting**: Simpan `nsec` Anda di tempat yang aman (misalnya Password Manager). Jika `nsec` hilang, tidak ada fitur *reset password* karena tidak ada operator server!

---

## Tata Kelola Komunitas (Community-Driven Governance)

Karena sistem ini **bebas dari Admin & Operator**, ketertiban komunitas dikelola sepenuhnya oleh anggota komunitas itu sendiri secara terdesentralisasi:

1. **Mute & Block List (NIP-51)**: Pengguna dapat membisukan (*mute*) pengguna lain yang mengganggu. Daftar mute disimpan di relay secara terenkripsi atau disimpan secara lokal di browser Anda.
2. **Web of Trust (WoT)**: Anda dapat memfilter pesan agar hanya menampilkan pesan dari pengguna yang Anda ikuti (*following*) atau diikutinya pengguna yang Anda percayai.
3. **Relay Selection**: Pengguna bebas menambah atau menghapus WebSocket Relay Nostr sesuai pilihan komunitas masing-masing.
