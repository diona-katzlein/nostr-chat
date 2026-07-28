# MEMORY.md - System Context & Persistent Project Memory

## Project Overview
- **Name**: NOSTR Community E2E Chat System
- **Stack**: Node.js, Express.js, EJS Template Engine, Vanilla CSS (Glassmorphism Dark Theme), WebSocket / Nostr-tools (Browser Nostr Client).
- **Core Philosophy**: Zero Admin, Zero Operator, 100% Peer-to-Peer & Community-driven via Nostr Protocol Relays.

## Architectural Decisions Log
1. **Client-Side Key Management**:
   - Private Keys (`nsec`) tidak pernah dikirimkan ke Express Backend.
   - Operasi penandatanganan event (Event Signing Kind 1/Kind 4) dilakukan 100% di browser pengguna (Web Crypto API / NIP-07 extension seperti Alby/nos2x).
2. **Relay Connectivity**:
   - Aplikasi menghubungkan browser pengguna secara langsung ke public Nostr relays (`wss://relay.damus.io`, `wss://nos.lol`, `wss://relay.nostr.band`, dll.).
   - Backend Express hanya menyajikan aset statis (HTML/EJS/CSS/JS Client) dan metadata awal aplikasi.
3. **Decentralized Moderation (Community-Driven)**:
   - Tidak ada peran `Admin` atau `Moderator` di tingkat database atau server.
   - Moderasi dilakukan secara privat dan kolektif melalui Mute Lists (NIP-51), Web of Trust (WoT), dan filter konten lokal pengguna.

## Active Tech Stack Versioning
- Node.js: >= 18.x
- Express: ^4.18.x
- EJS: ^3.1.x
- Nostr Tools / Browser Client Integration: NIP-01, NIP-04, NIP-19, NIP-51.
