import { PILLARS, PILLAR_ORDER } from './config.js';

const THREADS_STORAGE_KEY = 'sensa_chat_threads_v2';

const SENSA_AVATAR_SVG = `
  <svg viewBox="0 0 28 28" width="20" height="20" fill="none">
    <circle cx="9.6" cy="9.6" r="6.2" fill="#1F5E3B" />
    <circle cx="18.4" cy="9.6" r="6.2" fill="#1F5E3B" />
    <circle cx="9.6" cy="18.4" r="6.2" fill="#1F5E3B" />
    <circle cx="18.4" cy="18.4" r="6.2" fill="#1F5E3B" />
    <circle cx="14" cy="14" r="5.8" fill="#1F5E3B" />
    <ellipse cx="11.4" cy="14" rx="1.35" ry="2.35" fill="#FFFFFF" />
    <ellipse cx="16.6" cy="14" rx="1.35" ry="2.35" fill="#FFFFFF" />
  </svg>
`;

export class SensaChat {
  constructor({ getEntries, onEnsureHome, onSidebarClose, onThinkingChange, onSyncLayout }) {
    this.getEntries = getEntries;
    this.onEnsureHome = onEnsureHome || (() => {});
    this.onSidebarClose = onSidebarClose || (() => {});
    this.onThinkingChange = onThinkingChange || (() => {});
    this.onSyncLayout = onSyncLayout || ((opts, fn) => fn && fn());

    this.threads = this.loadThreads();
    this.activeThreadId = null;
    this.isTyping = false;

    this.mainChatWrap = document.getElementById('mainChatWrap');
    this.mainChatTitle = document.getElementById('mainChatTitle');
    this.mainChatMessages = document.getElementById('mainChatMessages');
    this.backToCloverBtn = document.getElementById('backToCloverBtn');

    this.dockForm = document.getElementById('dockAskForm');
    this.dockInput = document.getElementById('dockAskInput');
    this.dockSendBtn = document.getElementById('dockSendBtn');

    this.sidebarChatList = document.getElementById('sidebarChatList');
    this.newChatBtn = document.getElementById('newChatBtn');

    this.bindEvents();
    this.renderSidebarThreads();
    this.renderMainView({ animate: false });
  }

  hasActiveMessages() {
    const thread = this.getActiveThread();
    return Boolean(thread && thread.messages.length);
  }

  loadThreads() {
    try {
      const raw = localStorage.getItem(THREADS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // ignore storage errors
    }
    return [];
  }

  saveThreads() {
    try {
      localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(this.threads.slice(0, 30)));
    } catch {
      // ignore storage errors
    }
  }

  getActiveThread() {
    if (!this.activeThreadId) return null;
    return this.threads.find((t) => t.id === this.activeThreadId) || null;
  }

  startNewChat() {
    this.activeThreadId = null;
    this.isTyping = false;
    this.onThinkingChange(false);
    this.dockSendBtn.disabled = false;
    this.renderSidebarThreads();
    this.onSidebarClose();
    this.onEnsureHome();
    this.renderMainView({ animate: true });
  }

  selectThread(threadId) {
    this.activeThreadId = threadId;
    this.isTyping = false;
    this.onThinkingChange(false);
    this.dockSendBtn.disabled = false;
    this.onEnsureHome();
    this.onSidebarClose();
    this.renderSidebarThreads();
    this.renderMainView();
  }

  deleteThread(threadId) {
    this.threads = this.threads.filter((t) => t.id !== threadId);
    if (this.activeThreadId === threadId) {
      this.activeThreadId = null;
    }
    this.saveThreads();
    this.renderSidebarThreads();
    this.renderMainView();
  }

  bindEvents() {
    this.dockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.dockInput.value.trim();
      if (!text || this.isTyping) return;
      this.dockInput.value = '';
      this.sendMessage(text);
    });

    this.newChatBtn.addEventListener('click', () => this.startNewChat());
    this.backToCloverBtn.addEventListener('click', () => this.startNewChat());

    document.querySelectorAll('.chip-prompt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-prompt');
        if (prompt && !this.isTyping) this.sendMessage(prompt);
      });
    });
  }

  makeTitle(text) {
    const clean = text.trim().replace(/\s+/g, ' ');
    return clean.length > 36 ? `${clean.slice(0, 36)}…` : clean;
  }

  sendMessage(text) {
    this.onEnsureHome();

    const wasVisible = !this.mainChatWrap.hidden;
    let thread = this.getActiveThread();
    if (!thread) {
      thread = {
        id: `chat_${Date.now()}`,
        title: this.makeTitle(text),
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      this.threads.unshift(thread);
      this.activeThreadId = thread.id;
    }

    thread.messages.push({ role: 'user', text });
    thread.updatedAt = new Date().toISOString();

    // Move active thread to top of history list
    this.threads = [thread, ...this.threads.filter((t) => t.id !== thread.id)];
    this.saveThreads();
    this.renderSidebarThreads();

    if (wasVisible) {
      this.appendMessageRow('user', text);
    } else {
      this.renderMainView({ animate: true });
    }

    // Animate typing indicator + lively clover bob, then stream reply
    this.isTyping = true;
    this.onThinkingChange(true);
    this.dockSendBtn.disabled = true;

    const typingRow = this.appendTypingIndicator();
    this.scrollToBottom();

    const entries = this.getEntries() || [];
    const replyText = this.buildReply(text, entries);
    const threadId = thread.id;

    setTimeout(() => {
      if (this.activeThreadId !== threadId) {
        const target = this.threads.find((t) => t.id === threadId);
        if (target) {
          target.messages.push({ role: 'assistant', text: replyText });
          this.saveThreads();
        }
        this.isTyping = false;
        this.onThinkingChange(false);
        this.dockSendBtn.disabled = false;
        return;
      }

      typingRow.remove();
      const bubble = this.appendMessageRow('assistant', '');
      this.streamText(bubble, replyText, () => {
        const target = this.threads.find((t) => t.id === threadId);
        if (target) {
          target.messages.push({ role: 'assistant', text: replyText });
          target.updatedAt = new Date().toISOString();
          this.saveThreads();
        }
        this.isTyping = false;
        this.onThinkingChange(false);
        this.dockSendBtn.disabled = false;
        this.dockInput.focus();
      });
    }, 420);
  }

  streamText(el, fullText, onDone) {
    const tokens = fullText.split(/(\s+)/);
    let idx = 0;

    const step = () => {
      if (idx >= tokens.length) {
        el.textContent = fullText;
        this.scrollToBottom();
        onDone();
        return;
      }
      el.textContent += tokens[idx];
      idx += 1;
      this.scrollToBottom();
      setTimeout(step, 22);
    };
    step();
  }

  appendMessageRow(role, text) {
    const row = document.createElement('div');
    row.className = `chat-row ${role === 'user' ? 'is-user' : 'is-assistant'}`;

    if (role === 'assistant') {
      const avatar = document.createElement('span');
      avatar.className = 'chat-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = SENSA_AVATAR_SVG;
      row.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.textContent = text;
    row.appendChild(bubble);

    this.mainChatMessages.appendChild(row);
    return bubble;
  }

  appendTypingIndicator() {
    const row = document.createElement('div');
    row.className = 'chat-row is-assistant';
    row.innerHTML = `
      <span class="chat-avatar" aria-hidden="true">${SENSA_AVATAR_SVG}</span>
      <div class="chat-bubble">
        <span class="typing-dots" aria-label="Sensa is thinking">
          <span></span><span></span><span></span>
        </span>
      </div>
    `;
    this.mainChatMessages.appendChild(row);
    return row;
  }

  scrollToBottom() {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  }

  renderMainView({ animate = true } = {}) {
    const thread = this.getActiveThread();
    const willChat = Boolean(thread && thread.messages.length);

    this.onSyncLayout({ animate }, () => {
      if (!willChat) {
        this.mainChatWrap.hidden = true;
        this.mainChatMessages.innerHTML = '';
        return;
      }

      this.mainChatWrap.hidden = false;
      this.mainChatTitle.textContent = thread.title;
      this.mainChatMessages.innerHTML = '';
      for (const msg of thread.messages) {
        this.appendMessageRow(msg.role, msg.text);
      }
    });

    if (willChat) {
      this.scrollToBottom();
    }
  }

  renderSidebarThreads() {
    this.sidebarChatList.innerHTML = '';
    if (!this.threads.length) {
      const empty = document.createElement('div');
      empty.className = 'sidebar-chat-empty';
      empty.textContent = 'No chats yet';
      this.sidebarChatList.appendChild(empty);
      return;
    }

    for (const thread of this.threads) {
      const row = document.createElement('div');
      row.className = `sidebar-chat-row ${thread.id === this.activeThreadId ? 'is-active' : ''}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sidebar-chat-btn';
      btn.textContent = thread.title;
      btn.title = thread.title;
      btn.addEventListener('click', () => this.selectThread(thread.id));

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'sidebar-chat-delete';
      del.setAttribute('aria-label', `Delete chat ${thread.title}`);
      del.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteThread(thread.id);
      });

      row.appendChild(btn);
      row.appendChild(del);
      this.sidebarChatList.appendChild(row);
    }
  }

  buildReply(question, entries) {
    const q = question.toLowerCase();

    if (!entries.length) {
      return 'You have no entries logged yet. Click any leaf on the clover (or open a pillar from the left sidebar) to log your first habit, and I will track your balance automatically.';
    }

    const counts = { health: 0, fitness: 0, nutrition: 0, learning: 0 };
    let hydrationMl = 0;
    let hydrationCount = 0;
    let sleepHours = 0;
    let fitnessMin = 0;
    let learningMin = 0;
    let nutritionKcal = 0;
    let caffeineMg = 0;
    let ratingSum = 0;
    let ratingCount = 0;

    for (const item of entries) {
      if (counts[item.pillar] !== undefined) counts[item.pillar] += 1;
      const val = Number(item.value) || 0;
      const unit = String(item.unit || '').toLowerCase();

      if (item.category === 'hydration') {
        hydrationCount += 1;
        if (unit === 'ml') hydrationMl += val;
        if (unit === 'l') hydrationMl += val * 1000;
      }
      if (item.category === 'sleep' && (unit === 'hours' || unit === 'h' || unit === 'hr')) {
        sleepHours += val;
      }
      if (item.pillar === 'fitness' && (unit === 'min' || unit === 'minutes')) {
        fitnessMin += val;
      }
      if (item.pillar === 'learning' && (unit === 'min' || unit === 'minutes')) {
        learningMin += val;
      }
      if (item.pillar === 'nutrition' && unit === 'kcal') {
        nutritionKcal += val;
      }
      if (item.category === 'caffeine' && unit === 'mg') {
        caffeineMg += val;
      }
      if (item.rating != null && item.rating !== '') {
        const r = Number(item.rating);
        if (!Number.isNaN(r)) {
          ratingSum += r;
          ratingCount += 1;
        }
      }
    }

    const avgRating = ratingCount ? (ratingSum / ratingCount).toFixed(1) : null;
    const sortedAsc = [...PILLAR_ORDER].sort((a, b) => counts[a] - counts[b]);
    const sortedDesc = [...PILLAR_ORDER].sort((a, b) => counts[b] - counts[a]);
    const weakest = sortedAsc[0];
    const strongest = sortedDesc[0];

    if (q.includes('water') || q.includes('hydrat')) {
      if (!hydrationCount) {
        return 'No hydration logs found yet. Try logging a glass of water (e.g., 250–500 ml) under Health → Hydration.';
      }
      const pct = Math.min(100, Math.round((hydrationMl / 2000) * 100));
      return `You have ${hydrationCount} hydration log(s) totaling ${hydrationMl} ml (${pct}% of a 2000 ml daily target). ${
        hydrationMl >= 2000
          ? 'Nice work staying hydrated.'
          : `About ${Math.max(0, 2000 - hydrationMl)} ml left to reach 2000 ml.`
      }`;
    }

    if (q.includes('focus') || q.includes('attention') || q.includes('neglect') || q.includes('missing') || q.includes('next')) {
      const zeroPillars = PILLAR_ORDER.filter((p) => counts[p] === 0);
      if (zeroPillars.length) {
        const names = zeroPillars.map((p) => PILLARS[p].label).join(', ');
        return `You have no entries yet in: ${names}. Logging even one quick check-in there will round out your clover.`;
      }
      return `${PILLARS[weakest].label} has the fewest logs right now (${counts[weakest]}), while ${PILLARS[strongest].label} is leading (${counts[strongest]}). A quick ${PILLARS[weakest].label.toLowerCase()} entry is the easiest way to rebalance.`;
    }

    if (q.includes('fitness') || q.includes('workout') || q.includes('exercise')) {
      return `Fitness has ${counts.fitness} log(s)${
        fitnessMin ? ` totaling ${fitnessMin} min of tracked activity` : ''
      }.`;
    }

    if (q.includes('nutrition') || q.includes('meal') || q.includes('food') || q.includes('caffeine')) {
      const parts = [`Nutrition has ${counts.nutrition} log(s)`];
      if (nutritionKcal) parts.push(`${nutritionKcal} kcal logged`);
      if (caffeineMg) parts.push(`${caffeineMg} mg caffeine`);
      return `${parts.join(' · ')}.`;
    }

    if (q.includes('learn') || q.includes('study') || q.includes('read')) {
      return `Learning has ${counts.learning} log(s)${
        learningMin ? ` with ${learningMin} min of study/deep work` : ''
      }.`;
    }

    if (q.includes('health') || q.includes('sleep')) {
      const parts = [`Health has ${counts.health} log(s)`];
      if (hydrationMl) parts.push(`${hydrationMl} ml hydration`);
      if (sleepHours) parts.push(`${sleepHours} h sleep`);
      return `${parts.join(' · ')}.`;
    }

    const lines = [
      `Balance snapshot (${entries.length} total logs):`,
      `• Health: ${counts.health}${hydrationMl ? ` (${hydrationMl} ml water)` : ''}`,
      `• Fitness: ${counts.fitness}${fitnessMin ? ` (${fitnessMin} min)` : ''}`,
      `• Nutrition: ${counts.nutrition}${nutritionKcal ? ` (${nutritionKcal} kcal)` : ''}`,
      `• Learning: ${counts.learning}${learningMin ? ` (${learningMin} min)` : ''}`,
    ];
    if (avgRating) lines.push(`Average self-rating: ${avgRating} / 5.`);
    lines.push(
      counts[weakest] === 0
        ? `Tip: ${PILLARS[weakest].label} is still empty—tap its leaf to log your first entry.`
        : `Strongest pillar: ${PILLARS[strongest].label}. Most room to grow: ${PILLARS[weakest].label}.`
    );
    return lines.join('\n');
  }
}
