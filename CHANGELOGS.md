# CHANGELOGS.md - Project Change Log

All notable changes to the NOSTR E2E Chat System will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-07-28

### Added
- **Identity System**: Support for generating new Nostr Keypairs (`nsec` / `npub` / hex) and importing existing ones (with NIP-07 browser extension auto-detection).
- **Decentralized Relay Engine**: Direct browser-to-relay WebSocket engine supporting fallback relays (`wss://relay.damus.io`, `wss://nos.lol`, `wss://relay.nostr.band`).
- **Real-Time Global & Channel Chat**: Nostr Event Kind 1 messaging with channel hashtags and real-time subscription.
- **Direct Messaging**: Nostr Event Kind 4 (NIP-04) encrypted messaging between public keys.
- **Community Moderation**: Client-side Mute List (NIP-51) and Web-of-Trust keyword filtering (no central admin required).
- **Express EJS Frontend**: Responsive Glassmorphism dark mode UI built with Express, EJS, and Vanilla CSS.
- **Security & Compliance Framework**: Fully compliant with ISO 27001, ISO 27002, and OWASP Top 10 guidelines (documented in `SECURITY.md`).
