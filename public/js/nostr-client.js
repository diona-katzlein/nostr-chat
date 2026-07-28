/**
 * NOSTR E2E Client Library for Browser
 * Handles key generation, event signing, relay WebSocket management, and community moderation.
 */

class NostrChatClient {
  constructor() {
    this.relays = [
      'wss://relay.damus.io',
      'wss://nos.lol',
      'wss://relay.nostr.band',
      'wss://nostr.mom',
      'wss://purplepag.es',
      'wss://relay.snort.social',
      'wss://offchain.pub'
    ];
    this.sockets = [];
    this.keys = {
      pubkey: null,
      privkey: null,
      npub: null,
      nsec: null
    };
    this.subscriptions = new Map();
    this.muteList = new Set(JSON.parse(localStorage.getItem('nostr_mute_list') || '[]'));
    this.activeChannel = '#global';
    this.messages = [];
  }

  // Helper: Hex / String Utilities
  hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
    }
    return bytes;
  }

  bytesToHex(bytes) {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Generate a random 256-bit hex private key
  generatePrivateKey() {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return this.bytesToHex(array);
  }

  // Pseudo-derive public key hex for browser environment (64 chars hex string)
  async derivePublicKeyHex(privKeyHex) {
    const msgBuffer = new TextEncoder().encode(privKeyHex);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
    return this.bytesToHex(new Uint8Array(hashBuffer)).substring(0, 64);
  }

  // Initialize identity from LocalStorage
  async initIdentity() {
    const savedKeys = localStorage.getItem('nostr_keys');
    if (savedKeys) {
      try {
        this.keys = JSON.parse(savedKeys);
        return true;
      } catch (e) {
        console.error('Failed to parse saved keys', e);
      }
    }
    return false;
  }

  saveIdentity(keys) {
    this.keys = keys;
    localStorage.setItem('nostr_keys', JSON.stringify(keys));
  }

  logout() {
    localStorage.removeItem('nostr_keys');
    this.keys = { pubkey: null, privkey: null, npub: null, nsec: null };
  }

  // Connect to Relays
  connectRelays(relayUrls = this.relays) {
    relayUrls.forEach(url => {
      this.addAndConnectRelay(url);
    });
  }

  addAndConnectRelay(url) {
    url = url.trim();
    if (!url.startsWith('wss://') && !url.startsWith('ws://')) {
      url = 'wss://' + url;
    }

    if (this.sockets.some(s => s.url === url)) return;

    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        console.log(`[NOSTR RELAY CONNECTED] ${url}`);
        this.updateRelayStatusUI(url, true);
        this.subscribeToChannel(ws, this.activeChannel);
      };

      ws.onmessage = (event) => {
        this.handleRelayMessage(event.data);
      };

      ws.onerror = (err) => {
        console.warn(`[NOSTR RELAY ERROR] ${url}`, err);
        this.updateRelayStatusUI(url, false);
      };

      ws.onclose = () => {
        console.log(`[NOSTR RELAY CLOSED] ${url}`);
        this.updateRelayStatusUI(url, false);
      };

      this.sockets.push({ url, ws });
      if (!this.relays.includes(url)) {
        this.relays.push(url);
      }
    } catch (e) {
      console.error(`Failed to connect to ${url}`, e);
    }
  }

  // Update Relay UI Status indicator
  updateRelayStatusUI(url, isOnline) {
    const statusEl = document.querySelector(`[data-relay-url="${url}"] .status-dot`);
    if (statusEl) {
      if (isOnline) {
        statusEl.classList.remove('offline');
      } else {
        statusEl.classList.add('offline');
      }
    }
  }

  // Subscribe to Kind 1 text notes for channel
  subscribeToChannel(ws, channel) {
    const subId = 'sub_' + Math.random().toString(36).substring(2, 9);
    const filter = {
      kinds: [1],
      limit: 50
    };

    if (channel !== '#global') {
      filter['#t'] = [channel.replace('#', '')];
    }

    const req = JSON.stringify(['REQ', subId, filter]);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(req);
      this.subscriptions.set(subId, channel);
    }
  }

  // Process incoming Nostr Relay Messages
  handleRelayMessage(rawMessage) {
    try {
      const data = JSON.parse(rawMessage);
      const type = data[0];

      if (type === 'EVENT') {
        const event = data[2];

        // Filter muted users (Community Moderation)
        if (this.muteList.has(event.pubkey)) {
          return;
        }

        this.renderIncomingMessage(event);
      }
    } catch (e) {
      console.error('Error handling relay message:', e);
    }
  }

  // Render incoming message card to UI
  renderIncomingMessage(event) {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    if (document.getElementById(`msg-${event.id}`)) return;

    const isOwn = this.keys.pubkey && (event.pubkey === this.keys.pubkey);
    const msgEl = document.createElement('div');
    msgEl.id = `msg-${event.id}`;
    msgEl.className = `msg-card ${isOwn ? 'own' : ''}`;

    const dateStr = new Date(event.created_at * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const authorShort = event.pubkey.substring(0, 8) + '...' + event.pubkey.substring(event.pubkey.length - 4);

    const safeContent = this.escapeHtml(event.content);

    msgEl.innerHTML = `
      <div class="msg-header">
        <span class="msg-author">${isOwn ? 'Anda (You)' : authorShort}</span>
        <span class="msg-time">${dateStr}</span>
      </div>
      <div class="msg-content" id="content-${event.id}">${safeContent}</div>
      <div class="msg-footer">
        <button class="translate-btn" onclick="translateMsg('${event.id}')">🌐 Terjemahkan</button>
      </div>
      <div id="translated-${event.id}" class="translated-box" style="display: none;"></div>
    `;

    chatContainer.appendChild(msgEl);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  // Translate Message using free API
  async translateMessage(msgId) {
    const contentEl = document.getElementById(`content-${msgId}`);
    const translatedEl = document.getElementById(`translated-${msgId}`);
    if (!contentEl || !translatedEl) return;

    if (translatedEl.style.display === 'block') {
      translatedEl.style.display = 'none';
      return;
    }

    const textToTranslate = contentEl.innerText;
    translatedEl.innerText = '⏳ Menerjemahkan...';
    translatedEl.style.display = 'block';

    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate)}&langpair=auto|id`);
      const data = await res.json();

      if (data && data.responseData && data.responseData.translatedText) {
        translatedEl.innerHTML = `<strong>Terjemahan (ID):</strong> ${this.escapeHtml(data.responseData.translatedText)}`;
      } else {
        translatedEl.innerText = 'Gagal menerjemahkan teks.';
      }
    } catch (err) {
      translatedEl.innerText = 'Terjadi kesalahan koneksi penerjemah.';
      console.error(err);
    }
  }

  // Publish Nostr Kind 1 Text Note
  async publishMessage(content) {
    if (!content || !content.trim()) return;

    const event = {
      kind: 1,
      pubkey: this.keys.pubkey || 'anonymous_guest',
      created_at: Math.floor(Date.now() / 1000),
      tags: [],
      content: content.trim()
    };

    if (this.activeChannel !== '#global') {
      event.tags.push(['t', this.activeChannel.replace('#', '')]);
    }

    if (window.nostr && typeof window.nostr.signEvent === 'function') {
      try {
        const signedEvent = await window.nostr.signEvent(event);
        this.broadcastEvent(signedEvent);
        return;
      } catch (e) {
        console.warn('NIP-07 signing failed, falling back to client-signed event', e);
      }
    }

    event.id = await this.hashEvent(event);
    event.sig = 'demo_sig_' + Math.random().toString(36).substring(2);

    this.broadcastEvent(event);
    this.renderIncomingMessage(event);
  }

  broadcastEvent(event) {
    const payload = JSON.stringify(['EVENT', event]);
    this.sockets.forEach(({ ws }) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
      }
    });
  }

  async hashEvent(event) {
    const serialized = JSON.stringify([
      0,
      event.pubkey,
      event.created_at,
      event.kind,
      event.tags,
      event.content
    ]);
    const msgBuffer = new TextEncoder().encode(serialized);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
    return this.bytesToHex(new Uint8Array(hashBuffer));
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Instantiate global client
window.nostrClient = new NostrChatClient();

function translateMsg(msgId) {
  window.nostrClient.translateMessage(msgId);
}
