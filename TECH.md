# TECH.md - Technical Architecture & Protocol Specifications

## System Architecture Overview

Sistem ini dirancang dengan prinsip **Zero Trust Backend & Zero Server Moderation**. Express.js berperan semata-mata sebagai penyaji file statis dan view engine EJS, sementara obrolan real-time sepenuhnya diproses oleh browser klien langsung ke jaringan Nostr Relays via WebSocket.

```
+-----------------------------------------------------------------------+
|                            USER BROWSER                               |
|                                                                       |
|  [ EJS Views + Dynamic Glassmorphism UI ]                             |
|  [ Client-Side Crypto: Web Crypto API / nostr-tools / NIP-07 Extension ]|
|  [ Key Management: generate / import (nsec/npub/hex) ]                 |
|  [ Client-side Mute List & Web of Trust Filter (NIP-51) ]              |
+------------------------------------+----------------------------------+
                                     |
                WebSocket (wss://)   | Direct Connection (No Proxy)
                                     v
+-----------------------------------------------------------------------+
|                        DECENTRALIZED NOSTR RELAYS                     |
|  - wss://relay.damus.io                                               |
|  - wss://nos.lol                                                      |
|  - wss://relay.nostr.band                                             |
+-----------------------------------------------------------------------+
```

## Implemented Nostr NIPs (Nostr Implementation Possibilities)
- **NIP-01**: Basic protocol flow specifications (Events, Signatures, Kinds, Filters).
  - `Kind 0`: User Metadata (Profile Name, About, Avatar).
  - `Kind 1`: Short Text Note (Public Channels / Global Messages).
- **NIP-04**: Encrypted Direct Messages (Kind 4) using secp256k1 shared secret derivation.
- **NIP-07**: `window.nostr` browser extension support (Alby, nos2x) for zero-knowledge signing.
- **NIP-19**: bech32 encoding/decoding (`npub1...`, `nsec1...`, `note1...`).
- **NIP-51**: Categorized Lists (Client-side Mute/Block Lists for Community Moderation).

## Backend Specifications
- **Runtime**: Node.js
- **Framework**: Express.js
- **View Engine**: EJS (Embedded JavaScript)
- **State Storage**: Zero server database. Client session / LocalStorage untuk penyimpanan ephemeral lokal.
