(() => {
  'use strict';

  const EVENTS = [
    {
      id: 'battlebots',
      title: 'BattleBots Arena',
      category: 'combat',
      summary: '15kg combat robots clash in a polycarbonate-enclosed arena.',
      teamSize: '2–5 members',
      prize: '[PLACEHOLDER: ₹50,000]',
      contact: '[PLACEHOLDER: Rohan Verma • +91 90001 11111]',
      rules: [
        'Maximum robot weight: 15 kg (1% tolerance).',
        'No flame, liquid, or EMP weapons permitted.',
        'Wireless kill-switch / fail-safe is mandatory.',
        '3-minute rounds; knockout or judges’ decision.'
      ]
    },
    {
      id: 'line-follower',
      title: 'Turbo Line Follower',
      category: 'autonomous',
      summary: 'High-speed autonomous bots racing on a complex track with intersections.',
      teamSize: '1–3 members',
      prize: '[PLACEHOLDER: ₹25,000]',
      contact: '[PLACEHOLDER: Priya Nair • +91 90002 22222]',
      rules: [
        'Bot must be fully autonomous; no remote control.',
        'Max dimensions: 25cm × 25cm × 20cm.',
        '2 calibration runs allowed before timed finals.'
      ]
    },
    {
      id: 'micromouse',
      title: 'Micromouse Maze',
      category: 'autonomous',
      summary: 'Solve an unknown 16×16 maze in the shortest possible time.',
      teamSize: '1–3 members',
      prize: '[PLACEHOLDER: ₹30,000]',
      contact: '[PLACEHOLDER: Ananya Rao • +91 90003 33333]',
      rules: [
        'Robot must fit within 16cm × 16cm footprint.',
        'Max 5 runs within a 7-minute arena slot.',
        'Fastest run from start to center wins.'
      ]
    },
    {
      id: 'drone-sprint',
      title: 'FPV Drone Sprint',
      category: 'aerial',
      summary: 'Navigate gates, hoops, and sharp turns in an indoor netted course.',
      teamSize: '1–2 members',
      prize: '[PLACEHOLDER: ₹40,000]',
      contact: '[PLACEHOLDER: Kabir Singh • +91 90004 44444]',
      rules: [
        'Max frame size: 5-inch propellers; prop guards required.',
        '4S LiPo battery limit.',
        'FPV goggles or line-of-sight allowed.'
      ]
    },
    {
      id: 'robosoccer',
      title: 'RoboSoccer 2v2',
      category: 'combat',
      summary: 'Fast-paced 2v2 remote-controlled bots competing for goals.',
      teamSize: '2–4 members',
      prize: '[PLACEHOLDER: ₹20,000]',
      contact: '[PLACEHOLDER: Dev Patel • +91 90005 55555]',
      rules: [
        'Max bot weight: 3 kg per bot.',
        'No grabbing or trapping the ball inside chassis.',
        'Two 4-minute halves per match.'
      ]
    },
    {
      id: 'ai-vision',
      title: 'TomoGPTchi AI Challenge',
      category: 'ai',
      summary: 'Build an AI-powered robot assistant or vision-guided bot.',
      teamSize: '1–4 members',
      prize: '[PLACEHOLDER: ₹35,000]',
      contact: '[PLACEHOLDER: Meera Iyer • +91 90006 66666]',
      rules: [
        'Open to Raspberry Pi, Jetson, or laptop-tethered bots.',
        'Must demonstrate real-time perception or conversational AI.',
        '5-minute live demo + 3-minute Q&A.'
      ]
    }
  ];

  const SCHEDULE = {
    day1: [
      { time: '09:00 AM', title: 'Check-in & Pit Allocation', venue: 'Main Atrium' },
      { time: '10:00 AM', title: 'Opening Ceremony & Safety Briefing', venue: 'Robotics Arena' },
      { time: '11:00 AM', title: 'Turbo Line Follower — Qualifiers', venue: 'Track Zone A' },
      { time: '01:30 PM', title: 'BattleBots Arena — Round 1', venue: 'Combat Cage' },
      { time: '03:30 PM', title: 'FPV Drone Sprint — Time Trials', venue: 'Netted Drone Dome' },
      { time: '05:30 PM', title: 'RoboSoccer 2v2 — Group Stage', venue: 'Turf Arena' }
    ],
    day2: [
      { time: '09:30 AM', title: 'Micromouse Maze — Finals', venue: 'Track Zone B' },
      { time: '11:30 AM', title: 'TomoGPTchi AI Challenge — Live Demos', venue: 'AI Showcase Hall' },
      { time: '02:00 PM', title: 'BattleBots & RoboSoccer — Grand Finals', venue: 'Combat Cage' },
      { time: '04:30 PM', title: 'Valedictory & Prize Distribution', venue: 'Main Auditorium' }
    ]
  };

  const FAQS = [
    {
      q: 'Who can participate in RoboFiesta 2027?',
      a: 'Students from any college, university, or high school, as well as independent makers. Valid student/photo ID is required at check-in.'
    },
    {
      q: 'Can one team register for multiple events?',
      a: 'Yes! You can submit a separate registration for each event you wish to compete in.'
    },
    {
      q: 'Are power outlets and soldering stations provided?',
      a: 'Yes, every registered team gets pit access with 230V AC power strips and shared soldering/testing benches.'
    },
    {
      q: 'What is the registration fee?',
      a: '[PLACEHOLDER: ₹300 per team for standard events; ₹500 for BattleBots & Drone Sprint — payable at check-in or online.]'
    }
  ];

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('rf_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeToggle.querySelector('.theme-icon').textContent = savedTheme === 'dark' ? '☀️' : '🌙';

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('rf_theme', next);
    themeToggle.querySelector('.theme-icon').textContent = next === 'dark' ? '☀️' : '🌙';
  });

  // Mobile Menu
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Live Countdown
  const targetDate = new Date('2027-03-14T09:00:00+05:30').getTime();
  function updateCountdown() {
    const diff = Math.max(0, targetDate - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Events Rendering & Filtering
  const eventsGrid = document.getElementById('events-grid');
  const eventSearch = document.getElementById('event-search');
  const regEventSelect = document.getElementById('reg-event');
  let activeFilter = 'all';

  EVENTS.forEach((ev) => {
    const opt = document.createElement('option');
    opt.value = ev.title;
    opt.textContent = ev.title;
    regEventSelect.appendChild(opt);
  });

  function getEventArt(id) {
    const arts = {
      battlebots: `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><rect x="14" y="20" width="92" height="36" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="2.5"/><path d="M4 38 L14 28 L14 48 Z" fill="var(--accent-2)"/><path d="M116 38 L106 28 L106 48 Z" fill="var(--accent-2)"/><circle cx="42" cy="38" r="7" fill="var(--accent)"/><circle cx="78" cy="38" r="7" fill="var(--accent)"/><rect x="24" y="56" width="22" height="8" rx="3" fill="var(--text-muted)"/><rect x="74" y="56" width="22" height="8" rx="3" fill="var(--text-muted)"/></svg>`,
      'line-follower': `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><path d="M10 56 Q40 16 60 36 T110 18" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="6 4"/><rect x="44" y="24" width="32" height="24" rx="6" fill="var(--surface-2)" stroke="var(--accent-2)" stroke-width="2.5"/><circle cx="52" cy="36" r="3" fill="var(--accent)"/><circle cx="68" cy="36" r="3" fill="var(--accent)"/></svg>`,
      micromouse: `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><rect x="18" y="10" width="84" height="52" rx="4" fill="none" stroke="var(--border)" stroke-width="2"/><path d="M18 28 H54 V46 H80 M40 10 V28 M68 28 V62" fill="none" stroke="var(--accent)" stroke-width="2.5"/><circle cx="88" cy="46" r="7" fill="var(--accent-2)"/></svg>`,
      'drone-sprint': `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><line x1="30" y1="22" x2="90" y2="50" stroke="var(--text-muted)" stroke-width="2.5"/><line x1="90" y1="22" x2="30" y2="50" stroke="var(--text-muted)" stroke-width="2.5"/><circle cx="30" cy="22" r="10" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="90" cy="22" r="10" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="30" cy="50" r="10" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="90" cy="50" r="10" fill="none" stroke="var(--accent)" stroke-width="2"/><rect x="50" y="28" width="20" height="16" rx="5" fill="var(--accent-2)"/></svg>`,
      robosoccer: `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><rect x="16" y="12" width="88" height="48" rx="6" fill="none" stroke="var(--border)" stroke-width="2"/><line x1="60" y1="12" x2="60" y2="60" stroke="var(--border)" stroke-width="1.5"/><circle cx="60" cy="36" r="8" fill="var(--accent)"/><rect x="26" y="26" width="16" height="20" rx="4" fill="var(--accent-2)"/><rect x="78" y="26" width="16" height="20" rx="4" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="2"/></svg>`,
      'ai-vision': `<svg viewBox="0 0 120 72" class="event-art" aria-hidden="true"><rect x="34" y="14" width="52" height="44" rx="10" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="2.5"/><circle cx="49" cy="32" r="5" fill="var(--accent)"/><circle cx="71" cy="32" r="5" fill="var(--accent)"/><path d="M48 46 Q60 52 72 46" fill="none" stroke="var(--accent-2)" stroke-width="2.5" stroke-linecap="round"/><line x1="60" y1="6" x2="60" y2="14" stroke="var(--accent)" stroke-width="2.5"/></svg>`
    };
    return arts[id] || '';
  }

  function renderEvents() {
    const query = eventSearch.value.trim().toLowerCase();
    const filtered = EVENTS.filter((ev) => {
      const matchesCat = activeFilter === 'all' || ev.category === activeFilter;
      const matchesQuery =
        !query ||
        ev.title.toLowerCase().includes(query) ||
        ev.summary.toLowerCase().includes(query) ||
        ev.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    if (!filtered.length) {
      eventsGrid.innerHTML = '<p class="section-desc">No events match your search. Try clearing the filter.</p>';
      return;
    }

    eventsGrid.innerHTML = filtered
      .map(
        (ev) => `
      <article class="card event-card">
        <div>
          ${getEventArt(ev.id)}
          <span class="badge mono">${ev.category}</span>
          <h3>${ev.title}</h3>
          <p class="section-desc">${ev.summary}</p>
        </div>
        <div>
          <div class="event-meta">
            <span>Team: ${ev.teamSize}</span>
            <span>Prize: ${ev.prize}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-full btn-sm" data-event-id="${ev.id}" style="margin-top:0.75rem;">
            View Rules &amp; Details
          </button>
        </div>
      </article>`
      )
      .join('');
  }

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderEvents();
    });
  });
  eventSearch.addEventListener('input', renderEvents);
  renderEvents();

  // Event Detail Modal
  const eventModal = document.getElementById('event-modal');
  let lastFocusedEl = null;

  function openEventModal(eventId) {
    const ev = EVENTS.find((e) => e.id === eventId);
    if (!ev) return;
    lastFocusedEl = document.activeElement;
    document.getElementById('modal-category').textContent = ev.category;
    document.getElementById('modal-title').textContent = ev.title;
    document.getElementById('modal-desc').textContent = ev.summary;
    document.getElementById('modal-team').textContent = ev.teamSize;
    document.getElementById('modal-prize').textContent = ev.prize;
    document.getElementById('modal-contact').textContent = ev.contact;
    document.getElementById('modal-rules').innerHTML = ev.rules.map((r) => `<li>${r}</li>`).join('');
    document.getElementById('modal-register-btn').onclick = () => {
      regEventSelect.value = ev.title;
      closeEventModal();
    };
    eventModal.hidden = false;
    eventModal.querySelector('.modal-close').focus();
  }

  function closeEventModal() {
    eventModal.hidden = true;
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  eventsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-event-id]');
    if (btn) openEventModal(btn.dataset.eventId);
  });
  eventModal.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeEventModal));

  // Schedule Tabs
  const scheduleList = document.getElementById('schedule-list');
  function renderSchedule(day) {
    scheduleList.innerHTML = SCHEDULE[day]
      .map(
        (item) => `
      <div class="schedule-item">
        <span class="schedule-time">${item.time} • ${item.venue}</span>
        <strong>${item.title}</strong>
      </div>`
      )
      .join('');
  }
  document.querySelectorAll('.tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderSchedule(tab.dataset.day);
    });
  });
  renderSchedule('day1');

  // FAQ Accordion
  const faqList = document.getElementById('faq-list');
  faqList.innerHTML = FAQS.map(
    (item, idx) => `
    <div class="faq-item">
      <button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a-${idx}">
        <span>${item.q}</span>
        <span aria-hidden="true">+</span>
      </button>
      <p id="faq-a-${idx}" class="faq-a" hidden>${item.a}</p>
    </div>`
  ).join('');

  faqList.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    btn.querySelector('span[aria-hidden]').textContent = expanded ? '+' : '−';
    document.getElementById(btn.getAttribute('aria-controls')).hidden = expanded;
  });

  // Registration Form + Validation + Database Persistence
  const regForm = document.getElementById('registration-form');
  const regConfirmation = document.getElementById('reg-confirmation');

  function setError(id, msg) {
    document.getElementById(id).textContent = msg;
  }

  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    ['err-name', 'err-email', 'err-phone', 'err-event', 'err-team-size', 'err-college'].forEach((id) => setError(id, ''));
    regConfirmation.hidden = true;

    const payload = {
      name: regForm.name.value.trim(),
      email: regForm.email.value.trim(),
      phone: regForm.phone.value.trim(),
      event: regForm.event.value.trim(),
      teamSize: Number(regForm.teamSize.value),
      college: regForm.college.value.trim()
    };

    let valid = true;
    if (payload.name.length < 2) { setError('err-name', 'Please enter your full name.'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) { setError('err-email', 'Enter a valid email address.'); valid = false; }
    if (!/^[+\d\s-]{8,15}$/.test(payload.phone)) { setError('err-phone', 'Enter a valid phone number.'); valid = false; }
    if (!payload.event) { setError('err-event', 'Please select an event.'); valid = false; }
    if (payload.teamSize < 1 || payload.teamSize > 6) { setError('err-team-size', 'Team size must be between 1 and 6.'); valid = false; }
    if (payload.college.length < 2) { setError('err-college', 'Enter your college or organization.'); valid = false; }
    if (!valid) return;

    let regId = 'RF-' + Math.floor(100000 + Math.random() * 900000);
    let savedToServer = false;

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        regId = data.registration_id || regId;
        savedToServer = true;
      }
    } catch (_) {
      // Fallback to localStorage if static preview
    }

    if (!savedToServer) {
      const localRegs = JSON.parse(localStorage.getItem('rf_registrations') || '[]');
      localRegs.push({ ...payload, registration_id: regId, created_at: new Date().toISOString() });
      localStorage.setItem('rf_registrations', JSON.stringify(localRegs));
    }

    regConfirmation.hidden = false;
    regConfirmation.innerHTML = `<strong>Registration Confirmed!</strong><br>ID: <span class="mono">${regId}</span> — ${payload.name} (${payload.event}).`;
    regForm.reset();
  });

  // Organizer View Modal
  const orgModal = document.getElementById('organizer-modal');
  const orgList = document.getElementById('organizer-list');
  document.getElementById('open-organizer-btn').addEventListener('click', async () => {
    orgModal.hidden = false;
    orgList.innerHTML = '<p class="section-desc">Loading registrations...</p>';
    let rows = [];
    try {
      const res = await fetch('/api/registrations');
      if (res.ok) {
        const data = await res.json();
        rows = data.registrations || [];
      }
    } catch (_) {
      rows = JSON.parse(localStorage.getItem('rf_registrations') || '[]');
    }
    if (!rows.length) {
      orgList.innerHTML = '<p class="section-desc">No registrations yet.</p>';
      return;
    }
    orgList.innerHTML = rows
      .map(
        (r) => `
      <div class="org-row">
        <strong>${r.name}</strong> (<span class="mono">${r.registration_id}</span>) — <em>${r.event}</em><br>
        <small>${r.college} • Team of ${r.teamSize || r.team_size} • ${r.email} • ${r.phone}</small>
      </div>`
      )
      .join('');
  });
  orgModal.querySelectorAll('[data-close-org]').forEach((el) => el.addEventListener('click', () => { orgModal.hidden = true; }));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!eventModal.hidden) closeEventModal();
      if (!orgModal.hidden) orgModal.hidden = true;
      if (!chatPanel.hidden) toggleChat(false);
    }
  });

  // TomoGPTchi / RoboBot AI Chatbot
  const chatToggle = document.getElementById('chat-toggle');
  const chatPanel = document.getElementById('chat-panel');
  const chatClose = document.getElementById('chat-close');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  function toggleChat(force) {
    const show = typeof force === 'boolean' ? force : chatPanel.hidden;
    chatPanel.hidden = !show;
    chatToggle.setAttribute('aria-expanded', String(show));
    if (show) chatInput.focus();
  }

  chatToggle.addEventListener('click', () => toggleChat());
  chatClose.addEventListener('click', () => toggleChat(false));

  function appendMsg(text, sender) {
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function localBotReply(q) {
    const text = q.toLowerCase();
    if (text.includes('event') || text.includes('competition')) {
      return 'We have 6 events: BattleBots Arena, Turbo Line Follower, Micromouse Maze, FPV Drone Sprint, RoboSoccer 2v2, and the TomoGPTchi AI Challenge. Click any event card for full rules!';
    }
    if (text.includes('schedule') || text.includes('when') || text.includes('time') || text.includes('date')) {
      return 'RoboFiesta 2027 runs March 14–15, 2027 (9:00 AM onwards). Day 1 features qualifiers and Round 1 battles; Day 2 has Finals and Prize Distribution.';
    }
    if (text.includes('register') || text.includes('sign up') || text.includes('fee')) {
      return 'Scroll to the Register section, fill in your team details, and click "Complete Registration" — it takes under 60 seconds and gives you an instant Registration ID!';
    }
    if (text.includes('venue') || text.includes('where') || text.includes('location')) {
      return 'The fest is held at RV Institute of Technology and Management (RVITM), JP Nagar 8th Phase, Bengaluru.';
    }
    return 'I can help with RoboFiesta events, schedule, rules, venue, and registration! Try asking "What events are there?" or "How do I register?".';
  }

  async function sendChat(question) {
    appendMsg(question, 'user');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question })
      });
      if (res.ok) {
        const data = await res.json();
        appendMsg(data.reply, 'bot');
        return;
      }
    } catch (_) {
      // Fallback to local bot
    }
    appendMsg(localBotReply(question), 'bot');
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = chatInput.value.trim();
    if (!q) return;
    chatInput.value = '';
    sendChat(q);
  });

  document.querySelectorAll('.chat-quick-actions .chip').forEach((chip) => {
    chip.addEventListener('click', () => sendChat(chip.dataset.q));
  });

  // Bot Qualifier Checker
  const chkWeight = document.getElementById('chk-weight');
  const chkMode = document.getElementById('chk-mode');
  const chkResult = document.getElementById('chk-result');
  function updateChecker() {
    const w = parseFloat(chkWeight.value) || 0;
    const mode = chkMode.value;
    const matches = [];
    if (mode === 'autonomous' && w <= 2) matches.push('Turbo Line Follower', 'Micromouse Maze');
    if (mode === 'rc' && w <= 3) matches.push('RoboSoccer 2v2');
    if (mode === 'rc' && w <= 15) matches.push('BattleBots Arena');
    if (mode === 'aerial' && w <= 2) matches.push('FPV Drone Sprint');
    if (mode === 'ai') matches.push('TomoGPTchi AI Challenge');
    chkResult.textContent = matches.length
      ? '✅ Qualified for: ' + matches.join(', ')
      : '⚠️ Exceeds standard weight/mode limits — check BattleBots (15kg max).';
  }
  chkWeight.addEventListener('input', updateChecker);
  chkMode.addEventListener('change', updateChecker);
  updateChecker();
})();
