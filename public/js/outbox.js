// ========================================================
// OUTBOX: saves changes in the background so the UI never waits
// ========================================================
// Every change is applied on screen at once and queued here. The queue lives in
// localStorage, so it survives closing the app, and is sent one at a time in order.
// Each request carries an id made on this device, so a retry never saves twice.

const OUTBOX_KEY = 'cashflow_outbox';
const OUTBOX_MAX_SERVER_ERRORS = 8;

const outbox = {
  memory: [],
  storageOk: true,
  sending: false,
  retryTimer: null,
  attempts: 0,
  version: 0, // goes up with every queued change; lets refreshes spot stale responses
  onDrained: null // (kinds: Set<string>) => void
};

// 24-hex id in MongoDB ObjectId format
function newId() {
  const time = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const random = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
  return time + random;
}

function readOutbox() {
  if (outbox.storageOk) {
    try {
      outbox.memory = JSON.parse(localStorage.getItem(OUTBOX_KEY)) || [];
    } catch (_) {
      outbox.storageOk = false;
    }
  }
  return outbox.memory;
}

function writeOutbox(list) {
  outbox.memory = list;
  try {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(list));
  } catch (_) {
    outbox.storageOk = false;
  }
}

function hasPendingWrites() {
  return readOutbox().length > 0;
}

// kind: 'tx' | 'debt' | 'vault' | 'budget' | 'category'
function queueWrite(kind, method, url, body) {
  outbox.version++;
  writeOutbox([...readOutbox(), { id: newId(), kind, method, url, body, at: Date.now() }]);
  outbox.attempts = 0;
  flushOutbox();
}

async function sendWrite(op) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000); // a sleeping server can take a minute to wake
  try {
    const res = await fetch(op.url, {
      method: op.method,
      headers: op.body ? { 'Content-Type': 'application/json' } : undefined,
      body: op.body ? JSON.stringify(op.body) : undefined,
      signal: controller.signal,
      keepalive: true
    });
    const data = await res.json(); // a gateway error page is not JSON: caught below and retried
    if (data.offline) return { result: 'retry' };
    if (data.success) return { result: 'done' };
    if (op.method === 'DELETE' && res.status === 404) return { result: 'done' };
    if (res.status === 408 || res.status === 429) return { result: 'retry' };
    if (res.status >= 500) return { result: 'retry', serverError: true };
    return { result: 'rejected', message: data.message };
  } catch (_) {
    return { result: 'retry' };
  } finally {
    clearTimeout(timeout);
  }
}

async function flushOutbox() {
  if (outbox.sending) return;
  outbox.sending = true;
  clearTimeout(outbox.retryTimer);
  const kinds = new Set();

  for (let op; (op = readOutbox()[0]);) {
    let { result, message, serverError } = await sendWrite(op);

    if (serverError) {
      const errors = (op.errors || 0) + 1;
      writeOutbox(readOutbox().map(o => (o.id === op.id ? { ...o, errors } : o)));
      if (errors >= OUTBOX_MAX_SERVER_ERRORS) result = 'rejected';
    }

    if (result === 'retry') {
      outbox.sending = false;
      const delay = Math.min(30000, 1000 * 2 ** outbox.attempts++);
      outbox.retryTimer = setTimeout(flushOutbox, delay);
      renderOutboxStatus();
      return;
    }

    outbox.attempts = 0;
    kinds.add(op.kind);
    writeOutbox(readOutbox().filter(o => o.id !== op.id));
    if (result === 'rejected' && window.showToast) {
      window.showToast(message || 'A change could not be saved', 'danger');
    }
  }

  outbox.sending = false;
  renderOutboxStatus();
  if (kinds.size && outbox.onDrained) outbox.onDrained(kinds);
}

// Only speak up when saving is taking noticeably long
function renderOutboxStatus() {
  const banner = document.getElementById('outbox-banner');
  if (!banner) return;
  const pending = readOutbox();
  const isLate = pending.length > 0 && Date.now() - pending[0].at > 5000;
  banner.classList.toggle('hidden', !isLate);
  if (isLate) {
    banner.textContent = `${pending.length} ${pending.length === 1 ? 'change' : 'changes'} saved on this phone. Sending to the server…`;
  }
}
setInterval(renderOutboxStatus, 2000);

window.addEventListener('online', flushOutbox);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) flushOutbox();
});
