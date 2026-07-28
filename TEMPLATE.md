# TEMPLATE.md - Standardized Coding & Component Templates

Dokumen ini menyediakan templat standar untuk pembuatan komponen, modul JS, dan tampilan EJS dalam repositori ini.

## 1. EJS View Template Structure
```html
<%- include('partials/header') %>

<main class="container">
  <section class="glass-card">
    <h2><i class="icon"></i> Section Title</h2>
    <!-- Component Content -->
  </section>
</main>

<%- include('partials/footer') %>
```

## 2. Nostr Event Builder Client-Side Snippet
```javascript
// Standard Nostr Event Construction
async function createNostrEvent(kind, content, tags = []) {
  const event = {
    kind: kind,
    pubkey: currentPubKey,
    created_at: Math.floor(Date.now() / 1000),
    tags: tags,
    content: content
  };
  
  // Sign event via client-side method or extension
  event.id = calculateEventId(event);
  event.sig = await signEvent(event, privateKey);
  return event;
}
```

## 3. CSS Glassmorphic Card Utility Template
```css
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}
```
