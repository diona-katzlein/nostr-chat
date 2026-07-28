# AGENTS.md - Agent & Subagent Operational Guidelines

## Overview
Dokumen ini mendefinisikan peran, tanggung jawab, batas operasional, serta prosedur eksekusi bagi AI Agents dan Subagents yang bekerja pada repositori **NOSTR Chat Application**.

## Multi-Agent Architecture
Sistem ini dikembangkan dan dikelola dengan dukungan arsitektur multi-agent:
- **Lead Orchestrator (Main Agent)**: Memandu perencanaan, koordinasi arsitektur, integrasi antar komponen, serta menyajikan visualisasi UI.
- **Research Subagent**: Melakukan eksplorasi codebase, penelusuran dokumentasi NIP (Nostr Implementation Possibilities), dan pencarian standar keamanan.
- **Security & Compliance Subagent**: Mengaudit kepatuhan kode terhadap ISO 27001, ISO 27002, dan OWASP Top 10.
- **Code Execution Subagent**: Melakukan refactoring, pengujian unit/integrasi, serta pembuatan komponen EJS dan Express.

## Principles of Agentic Execution
1. **Decentralized Protocol Compliance**: Setiap perubahan pada logika obrolan (chat) harus mematuhi protokol NOSTR (NIP-01, NIP-04, NIP-17, NIP-19, NIP-51).
2. **Zero Central Authority**: Tidak boleh ada fitur yang menambahkan *backdoor*, *admin override*, *hardcoded moderation key*, atau enkripsi simetris terpusat.
3. **No Direct Secret Storage**: Agen dilarang menyimpan atau mencatat `nsec` (private key) pengguna ke dalam log server atau penyimpanan persisten backend.
4. **Empirical Verification**: Agen harus memverifikasi sintaksis dan pengoperasian backend (misal via `node server.js` atau tes integrasi) sebelum menyelesaikan tugas.

## Interaction Protocols
- **Subagent Communication**: Gunakan pesan terstruktur saat mendelegasikan tugas antar subagent.
- **Context Preservation**: Update `MEMORY.md` setelah perubahan arsitektur utama.
- **Traceability**: Semua keputusan penting harus dicatat dalam `DEVLOGS.md`.
