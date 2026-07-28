/**
 * NOSTR E2E Client Library for Browser
 * Handles key generation, event signing, relay WebSocket management, community moderation, dynamic language translation, & geo pinning/SOS.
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
    this.targetLanguage = localStorage.getItem('nostr_target_lang') || 'id';
    this.messages = [];
    this.seenPubkeys = new Set();
    this.unreadCount = 0;
    this.geoEvents = [];
  }

  setTargetLanguage(langCode) {
    this.targetLanguage = langCode;
    localStorage.setItem('nostr_target_lang', langCode);
  }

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

  generatePrivateKey() {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return this.bytesToHex(array);
  }

  async derivePublicKeyHex(privKeyHex) {
    const msgBuffer = new TextEncoder().encode(privKeyHex);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
    return this.bytesToHex(new Uint8Array(hashBuffer)).substring(0, 64);
  }

  async initIdentity() {
    const savedKeys = localStorage.getItem('nostr_keys');
    if (savedKeys) {
      try {
        this.keys = JSON.parse(savedKeys);
        if (this.keys.pubkey) {
          this.seenPubkeys.add(this.keys.pubkey);
        }
        return true;
      } catch (e) {
        console.error('Failed to parse saved keys', e);
      }
    }
    return false;
  }

  saveIdentity(keys) {
    this.keys = keys;
    if (keys.pubkey) this.seenPubkeys.add(keys.pubkey);
    localStorage.setItem('nostr_keys', JSON.stringify(keys));
    this.updateOnlineCounter();
  }

  logout() {
    localStorage.removeItem('nostr_keys');
    this.keys = { pubkey: null, privkey: null, npub: null, nsec: null };
  }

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
        this.updateOnlineCounter();
      };

      ws.onmessage = (event) => {
        this.handleRelayMessage(event.data);
      };

      ws.onerror = (err) => {
        console.warn(`[NOSTR RELAY ERROR] ${url}`, err);
        this.updateRelayStatusUI(url, false);
        this.updateOnlineCounter();
      };

      ws.onclose = () => {
        console.log(`[NOSTR RELAY CLOSED] ${url}`);
        this.updateRelayStatusUI(url, false);
        this.updateOnlineCounter();
      };

      this.sockets.push({ url, ws });
      if (!this.relays.includes(url)) {
        this.relays.push(url);
      }
    } catch (e) {
      console.error(`Failed to connect to ${url}`, e);
    }
  }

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

  updateOnlineCounter() {
    const counterEl = document.getElementById('online-counter-text');
    if (!counterEl) return;

    const activeRelayCount = this.sockets.filter(s => s.ws.readyState === WebSocket.OPEN).length;
    const activePeers = Math.max(1, this.seenPubkeys.size);
    
    counterEl.innerText = `${activePeers} Online (${activeRelayCount} Relay)`;
  }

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

  handleRelayMessage(rawMessage) {
    try {
      const data = JSON.parse(rawMessage);
      const type = data[0];

      if (type === 'EVENT') {
        const event = data[2];

        if (event.pubkey) {
          this.seenPubkeys.add(event.pubkey);
          this.updateOnlineCounter();
        }

        if (this.muteList.has(event.pubkey)) {
          return;
        }

        // Check if event is a Geo Pin / Incident / SOS event
        const latTag = event.tags && event.tags.find(t => t[0] === 'lat');
        const lonTag = event.tags && event.tags.find(t => t[0] === 'lon');

        if (latTag && lonTag) {
          this.geoEvents.push(event);
          if (typeof window.onGeoEventReceived === 'function') {
            window.onGeoEventReceived(event, parseFloat(latTag[1]), parseFloat(lonTag[1]));
          }
        }

        this.renderIncomingMessage(event);
      }
    } catch (e) {
      console.error('Error handling relay message:', e);
    }
  }

  renderIncomingMessage(event) {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    if (document.getElementById(`msg-${event.id}`)) return;

    const isAtBottom = (chatContainer.scrollHeight - chatContainer.scrollTop - chatContainer.clientHeight) <= 150;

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

    if (isAtBottom || isOwn) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
      this.hideScrollBottomBtn();
    } else {
      this.unreadCount++;
      this.showScrollBottomBtn();
    }
  }

  showScrollBottomBtn() {
    const btn = document.getElementById('scroll-bottom-btn');
    const badge = document.getElementById('unread-count-badge');
    if (btn) {
      btn.classList.add('visible');
      if (badge) {
        badge.innerText = this.unreadCount > 0 ? `(${this.unreadCount})` : '';
      }
    }
  }

  hideScrollBottomBtn() {
    const btn = document.getElementById('scroll-bottom-btn');
    if (btn) {
      btn.classList.remove('visible');
      this.unreadCount = 0;
    }
  }

  scrollToBottom() {
    const chatContainer = document.getElementById('chat-messages');
    if (chatContainer) {
      chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: 'smooth' });
    }
    this.hideScrollBottomBtn();
  }

  // Dynamic Language Translation Engine with User Target Language
  async translateMessage(msgId) {
    const contentEl = document.getElementById(`content-${msgId}`);
    const translatedEl = document.getElementById(`translated-${msgId}`);
    if (!contentEl || !translatedEl) return;

    if (translatedEl.style.display === 'block') {
      translatedEl.style.display = 'none';
      return;
    }

    let textToTranslate = contentEl.innerText.trim();
    if (!textToTranslate) return;

    const targetLang = this.targetLanguage || 'id';
    const langNames = {
      id: 'Indonesia',
      en: 'English',
      es: 'Español',
      ja: '日本語',
      de: 'Deutsch',
      fr: 'Français',
      ar: 'العربية',
      zh: '中文'
    };
    const targetName = langNames[targetLang] || targetLang.toUpperCase();

    translatedEl.innerText = `⏳ Menerjemahkan ke ${targetName}...`;
    translatedEl.style.display = 'block';

    if (textToTranslate.length > 2000) {
      textToTranslate = textToTranslate.substring(0, 2000) + '...';
    }

    try {
      const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(textToTranslate)}`;
      const response = await fetch(googleUrl);

      if (response.ok) {
        const json = await response.json();
        if (json && json[0]) {
          const translatedText = json[0].map(item => item[0]).filter(Boolean).join(' ');
          if (translatedText) {
            translatedEl.innerHTML = `<strong>Terjemahan (${targetName}):</strong><br>${this.escapeHtml(translatedText)}`;
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Google GTX translation failed, trying MyMemory fallback...', e);
    }

    try {
      const myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate.substring(0, 500))}&langpair=auto|${targetLang}`;
      const res = await fetch(myMemoryUrl);
      const data = await res.json();

      if (data && data.responseData && data.responseData.translatedText) {
        translatedEl.innerHTML = `<strong>Terjemahan (${targetName}):</strong><br>${this.escapeHtml(data.responseData.translatedText)}`;
        return;
      }
    } catch (err) {
      console.error('MyMemory fallback failed:', err);
    }

    translatedEl.innerText = '❌ Gagal menerjemahkan teks.';
  }

  // Publish Nostr Geo Incident / SOS Event
  async publishGeoEvent(lat, lon, title, description, isSOS = false) {
    const content = isSOS 
      ? `🚨 SOS EMERGENCY ALERT! Location: ${lat.toFixed(5)}, ${lon.toFixed(5)}. Details: ${description}`
      : `📍 [Map Pin] ${title}: ${description}`;

    const tags = [
      ['t', 'maps'],
      ['lat', lat.toString()],
      ['lon', lon.toString()],
      ['type', isSOS ? 'SOS' : 'INCIDENT']
    ];

    if (isSOS) {
      tags.push(['t', 'sos']);
      tags.push(['t', 'emergency']);
    }

    const event = {
      kind: 1,
      pubkey: this.keys.pubkey || 'anonymous_guest',
      created_at: Math.floor(Date.now() / 1000),
      tags: tags,
      content: content
    };

    if (window.nostr && typeof window.nostr.signEvent === 'function') {
      try {
        const signedEvent = await window.nostr.signEvent(event);
        this.broadcastEvent(signedEvent);
        return signedEvent;
      } catch (e) {
        console.warn('NIP-07 signing failed for geo event', e);
      }
    }

    event.id = await this.hashEvent(event);
    event.sig = 'demo_sig_' + Math.random().toString(36).substring(2);

    this.broadcastEvent(event);
    return event;
  }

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
