/**
 * Talk About This — Main Application Controller
 * Shared UI helpers, Navigation, Landing Page, Overlap Dashboard (Venn & Constellation),
 * Conversation Experience (Modes, 10 Questions, Surprise Me, Journey), and About Page.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Shared UI Utilities
  const UI = {
    showToast(message) {
      let region = document.getElementById('toast-region');
      if (!region) {
        region = document.createElement('div');
        region.id = 'toast-region';
        region.className = 'toast-region';
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        document.body.appendChild(region);
      }

      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
      region.appendChild(toast);

      global.setTimeout(() => {
        toast.remove();
      }, 3000);
    },

    initNavigation() {
      const menuBtn = document.querySelector('[data-mobile-menu-btn]');
      const panel = document.getElementById('mobile-nav-panel');
      if (!menuBtn || !panel) return;

      const setOpen = (open) => {
        panel.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      };

      menuBtn.addEventListener('click', () => {
        const isOpen = panel.classList.contains('is-open');
        setOpen(!isOpen);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('is-open')) {
          setOpen(false);
          menuBtn.focus();
        }
      });

      panel.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });
    }
  };

  TAT.UI = UI;

  /* ========================================================================
     1. LANDING PAGE (index.html)
     ======================================================================== */
  function initLandingPage() {
    const root = document.querySelector('[data-page="home"]');
    if (!root) return;

    const { Storage } = TAT;

    const tryExampleBtn = document.getElementById('try-example-btn');
    if (tryExampleBtn) {
      tryExampleBtn.addEventListener('click', () => {
        Storage.loadSamplePair('aaravMaya');
        global.location.href = 'overlap.html';
      });
    }

    const resumeBanner = document.getElementById('resume-session-banner');
    const resumeText = document.getElementById('resume-session-text');
    const stats = Storage.getStorageStats();
    if (resumeBanner && resumeText && stats.hasProfiles) {
      const p = Storage.getProfiles();
      const match = TAT.Matching.analyzeProfiles(p.personA, p.personB);
      resumeBanner.classList.remove('hidden');
      resumeText.textContent = `Saved session active: ${p.personA.name} & ${p.personB.name} (${match.overlapPercent}% overlap).`;
    }
  }

  /* ========================================================================
     2. OVERLAP DASHBOARD (overlap.html)
     ======================================================================== */
  function initOverlapPage() {
    const root = document.querySelector('[data-page="overlap"]');
    if (!root) return;

    const { Storage, Matching } = TAT;
    const profiles = Storage.getProfiles();
    const emptyEl = document.getElementById('overlap-empty');
    const contentEl = document.getElementById('overlap-content');

    const hasEnough =
      (profiles.personA.name || '').trim() &&
      (profiles.personB.name || '').trim() &&
      profiles.personA.interests.length > 0 &&
      profiles.personB.interests.length > 0;

    if (!hasEnough) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (contentEl) contentEl.classList.add('hidden');

      const loadDemoBtn = document.getElementById('overlap-load-demo');
      if (loadDemoBtn) {
        loadDemoBtn.addEventListener('click', () => {
          Storage.loadSamplePair('aaravMaya');
          global.location.reload();
        });
      }
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    if (contentEl) contentEl.classList.remove('hidden');

    // Always recompute fresh from profiles so changes stay synchronized
    const match = Matching.analyzeProfiles(profiles.personA, profiles.personB);
    Storage.saveMatchResult(match);

    const aName = match.personA.name;
    const bName = match.personB.name;

    // Header summary
    const pairTitle = document.getElementById('overlap-pair-title');
    if (pairTitle) {
      pairTitle.textContent = `${aName} & ${bName}`;
    }

    const subtitleEl = document.getElementById('overlap-summary-line');
    if (subtitleEl) {
      subtitleEl.textContent = `${match.exactMatches.length} exact matches, ${match.relatedMatches.length} related connections, and ${match.discoveryOpportunities.length} discovery opportunities across ${match.formula.unionCount} unique interests.`;
    }

    // Ring gauge
    const percentEl = document.getElementById('overlap-percent-value');
    const ringCircle = document.getElementById('overlap-ring-progress');
    if (percentEl) percentEl.textContent = `${match.overlapPercent}%`;
    if (ringCircle) {
      const r = 68;
      const circumference = 2 * Math.PI * r;
      ringCircle.style.strokeDasharray = `${circumference}`;
      const offset = circumference - (match.overlapPercent / 100) * circumference;
      // Trigger smooth transition on next frame
      requestAnimationFrame(() => {
        ringCircle.style.strokeDashoffset = `${offset}`;
      });
    }

    const formulaEl = document.getElementById('overlap-formula-text');
    if (formulaEl) {
      formulaEl.textContent = `Formula: ${match.formula.expression} = ${match.overlapPercent}%`;
    }

    // Exact Matches
    const exactWrap = document.getElementById('exact-matches-list');
    const exactBadge = document.getElementById('exact-count-badge');
    if (exactBadge) exactBadge.textContent = String(match.exactMatches.length);
    if (exactWrap) {
      if (match.exactMatches.length === 0) {
        exactWrap.innerHTML = `<div class="card-subtle"><p class="field-hint">No identical interest picks yet—check out your Related Matches and Discovery Opportunities below, which still spark great conversations!</p></div>`;
      } else {
        exactWrap.innerHTML = match.exactMatches.map((em) => `
          <article class="card stack-sm">
            <div class="cluster" style="justify-content: space-between;">
              <span class="badge badge-exact">Exact Match</span>
              <span class="badge badge-neutral">${escapeHtml(em.categoryLabel)}</span>
            </div>
            <h3>${escapeHtml(em.name)}</h3>
            <p style="font-size:0.9rem">${escapeHtml(em.why)}</p>
          </article>
        `).join('');
      }
    }

    // Related Matches + Why You Match
    const relatedWrap = document.getElementById('related-matches-list');
    const relatedBadge = document.getElementById('related-count-badge');
    if (relatedBadge) relatedBadge.textContent = String(match.relatedMatches.length);
    if (relatedWrap) {
      if (match.relatedMatches.length === 0) {
        relatedWrap.innerHTML = `<div class="card-subtle"><p class="field-hint">No cross-interest related clusters found between your current selections.</p></div>`;
      } else {
        relatedWrap.innerHTML = match.relatedMatches.slice(0, 8).map((rm) => `
          <article class="card stack-sm">
            <div class="cluster" style="justify-content: space-between;">
              <span class="badge badge-related">${escapeHtml(rm.connectionLabel)}</span>
              <span class="field-hint">${rm.strength >= 0.6 ? 'Strong bridge' : 'Same category'}</span>
            </div>
            <h3>${escapeHtml(rm.aInterest.name)} <span class="text-brand" aria-hidden="true">↔</span> ${escapeHtml(rm.bInterest.name)}</h3>
            <p style="font-size:0.9rem"><strong>Why you match:</strong> ${escapeHtml(rm.why)}</p>
          </article>
        `).join('');
      }
    }

    // Discovery Opportunities + Mutual Discovery
    const discBadge = document.getElementById('discovery-count-badge');
    if (discBadge) discBadge.textContent = String(match.discoveryOpportunities.length);

    const aIntroWrap = document.getElementById('mutual-a-intro');
    const bIntroWrap = document.getElementById('mutual-b-intro');
    const aIntroTitle = document.getElementById('mutual-a-title');
    const bIntroTitle = document.getElementById('mutual-b-title');

    if (aIntroTitle) aIntroTitle.textContent = `What ${aName} can introduce to ${bName}`;
    if (bIntroTitle) bIntroTitle.textContent = `What ${bName} can introduce to ${aName}`;

    const renderIntroList = (items) => {
      if (!items || items.length === 0) {
        return `<p class="field-hint">You already share nearly everything in common!</p>`;
      }
      return `<ul class="stack-sm">${items.map((item) => `
        <li class="card-subtle stack-sm">
          <div class="cluster" style="justify-content: space-between;">
            <strong>${escapeHtml(item.name)}</strong>
            <span class="badge ${item.explicit ? 'badge-discovery' : 'badge-neutral'}">${item.explicit ? 'Requested Explore' : escapeHtml(item.categoryLabel)}</span>
          </div>
          <p style="font-size:0.875rem">${escapeHtml(item.reason)}</p>
        </li>
      `).join('')}</ul>`;
    };

    if (aIntroWrap) aIntroWrap.innerHTML = renderIntroList(match.mutualDiscovery.aCanIntroduce);
    if (bIntroWrap) bIntroWrap.innerHTML = renderIntroList(match.mutualDiscovery.bCanIntroduce);

    // Category-wise Overlap Bars + Accessible Table
    const catWrap = document.getElementById('category-overlap-bars');
    const catTableBody = document.getElementById('category-overlap-table-body');
    const activeCats = match.categoryBreakdown.filter((c) => c.aCount > 0 || c.bCount > 0);
    if (catWrap) {
      if (activeCats.length === 0) {
        catWrap.innerHTML = '<p class="field-hint">No category data yet.</p>';
      } else {
        catWrap.innerHTML = activeCats.map((cat) => `
          <div class="cat-bar-row">
            <div>
              <strong style="font-size:0.9rem">${escapeHtml(cat.label)}</strong>
              <div class="field-hint">${cat.exactCount} exact • ${cat.relatedCount} related</div>
            </div>
            <div class="cat-bar-track" role="presentation">
              <div class="cat-bar-fill" style="inline-size: ${cat.scorePercent}%"></div>
            </div>
            <span class="tabular-nums" style="font-weight:700; min-inline-size:2.75rem; text-align:end">${cat.scorePercent}%</span>
          </div>
        `).join('');
      }
    }
    if (catTableBody) {
      catTableBody.innerHTML = activeCats.map((cat) => `
        <tr>
          <td>${escapeHtml(cat.label)}</td>
          <td>${cat.aCount}</td>
          <td>${cat.bCount}</td>
          <td>${cat.exactCount}</td>
          <td>${cat.relatedCount}</td>
          <td>${cat.scorePercent}%</td>
        </tr>
      `).join('');
    }

    // Visual Venn Diagram (Interactive SVG)
    renderVennDiagram(match);

    // Advanced Feature 1: Interactive Overlap Constellation
    renderConstellation(match);
  }

  function renderVennDiagram(match) {
    const wrap = document.getElementById('venn-viz');
    const detailEl = document.getElementById('venn-detail-text');
    if (!wrap) return;

    const aName = match.personA.name;
    const bName = match.personB.name;
    const exactNames = new Set(match.exactMatches.map((m) => m.name));
    const aOnly = match.personA.interests.filter((i) => !exactNames.has(i.name));
    const bOnly = match.personB.interests.filter((i) => !exactNames.has(i.name));
    const shared = match.exactMatches;

    wrap.innerHTML = `
      <svg viewBox="0 0 520 260" role="img" aria-label="Venn diagram comparing ${escapeHtml(aName)} and ${escapeHtml(bName)}'s interests" style="inline-size:100%; block-size:auto;">
        <circle cx="190" cy="130" r="105" fill="#7c3aed" fill-opacity="0.18" stroke="#7c3aed" stroke-width="2.5" data-venn-zone="a" style="cursor:pointer" />
        <circle cx="330" cy="130" r="105" fill="#6366f1" fill-opacity="0.18" stroke="#6366f1" stroke-width="2.5" data-venn-zone="b" style="cursor:pointer" />
        <path d="M260 51.5 A105 105 0 0 1 260 208.5 A105 105 0 0 1 260 51.5 Z" fill="#8b5cf6" fill-opacity="0.28" data-venn-zone="shared" style="cursor:pointer" />
        <text x="135" y="105" text-anchor="middle" fill="currentColor" font-weight="700" font-size="14">${escapeHtml(aName)}</text>
        <text x="135" y="130" text-anchor="middle" fill="currentColor" font-weight="800" font-size="22">${aOnly.length}</text>
        <text x="135" y="150" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="11">unique picks</text>

        <text x="260" y="114" text-anchor="middle" fill="currentColor" font-weight="800" font-size="24">${shared.length}</text>
        <text x="260" y="134" text-anchor="middle" fill="currentColor" font-weight="700" font-size="12">exact</text>
        <text x="260" y="154" text-anchor="middle" fill="currentColor" opacity="0.85" font-size="11">+${match.relatedMatches.length} related</text>

        <text x="385" y="105" text-anchor="middle" fill="currentColor" font-weight="700" font-size="14">${escapeHtml(bName)}</text>
        <text x="385" y="130" text-anchor="middle" fill="currentColor" font-weight="800" font-size="22">${bOnly.length}</text>
        <text x="385" y="150" text-anchor="middle" fill="currentColor" opacity="0.75" font-size="11">unique picks</text>
      </svg>
    `;

    const setZoneInfo = (zone) => {
      if (!detailEl) return;
      if (zone === 'a') {
        detailEl.textContent = `${aName}'s unique picks: ${aOnly.map((i) => i.name).join(', ') || 'None — all shared!'}`;
      } else if (zone === 'b') {
        detailEl.textContent = `${bName}'s unique picks: ${bOnly.map((i) => i.name).join(', ') || 'None — all shared!'}`;
      } else {
        detailEl.textContent = `Shared center (${match.overlapPercent}% overlap): ${shared.map((i) => i.name).join(', ') || 'Connected through related clusters!'}`;
      }
    };

    wrap.querySelectorAll('[data-venn-zone]').forEach((el) => {
      el.addEventListener('click', () => setZoneInfo(el.getAttribute('data-venn-zone')));
    });
    setZoneInfo('shared');
  }

  function renderConstellation(match) {
    const svg = document.getElementById('constellation-svg');
    const inspector = document.getElementById('constellation-inspector');
    if (!svg) return;

    const aName = match.personA.name;
    const bName = match.personB.name;

    const exactNorms = new Set(match.exactMatches.map((m) => m.norm));
    const aUnique = match.personA.interests.filter((i) => !exactNorms.has(i.norm)).slice(0, 8);
    const bUnique = match.personB.interests.filter((i) => !exactNorms.has(i.norm)).slice(0, 8);
    const exactList = match.exactMatches.slice(0, 6);

    const width = 680;
    const height = Math.max(340, Math.max(aUnique.length, bUnique.length, exactList.length) * 52 + 80);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const nodes = [];
    const nodeByKey = new Map();

    // Left column (Person A unique)
    aUnique.forEach((item, idx) => {
      const y = ((idx + 1) / (aUnique.length + 1)) * (height - 60) + 35;
      const key = `A:${item.norm}`;
      const node = { key, side: 'A', label: item.name, x: 115, y, color: '#7c3aed', item };
      nodes.push(node);
      nodeByKey.set(key, node);
    });

    // Center column (Exact matches)
    exactList.forEach((item, idx) => {
      const y = ((idx + 1) / (exactList.length + 1)) * (height - 60) + 35;
      const key = `E:${item.norm}`;
      const node = { key, side: 'E', label: item.name, x: width / 2, y, color: '#5b21b6', item };
      nodes.push(node);
      nodeByKey.set(key, node);
    });

    // Right column (Person B unique)
    bUnique.forEach((item, idx) => {
      const y = ((idx + 1) / (bUnique.length + 1)) * (height - 60) + 35;
      const key = `B:${item.norm}`;
      const node = { key, side: 'B', label: item.name, x: width - 115, y, color: '#6366f1', item };
      nodes.push(node);
      nodeByKey.set(key, node);
    });

    const edges = [];

    // Related match edges (A -> B)
    match.relatedMatches.forEach((rm) => {
      const from = nodeByKey.get(`A:${rm.aInterest.norm}`);
      const to = nodeByKey.get(`B:${rm.bInterest.norm}`);
      if (from && to) {
        edges.push({
          id: `rel-${rm.id}`,
          from,
          to,
          type: 'related',
          stroke: '#6366f1',
          dash: '5 4',
          why: rm.why,
          title: `${rm.aInterest.name} ↔ ${rm.bInterest.name} (${rm.connectionLabel})`
        });
      }
    });

    // Discovery edges
    match.discoveryOpportunities.forEach((d) => {
      const from = nodeByKey.get(d.direction === 'a-to-b' ? `A:${d.interest.norm}` : `B:${d.interest.norm}`);
      const to = nodeByKey.get(d.direction === 'a-to-b' ? `B:${d.requestedInterest.norm}` : `A:${d.requestedInterest.norm}`);
      if (from && to) {
        edges.push({
          id: `disc-${d.id}`,
          from,
          to,
          type: 'discovery',
          stroke: '#d97706',
          dash: '2 4',
          why: d.why,
          title: `Discovery: ${d.interest.name}`
        });
      }
    });

    // Render SVG headers, edges, and nodes
    let svgHtml = `
      <text x="115" y="22" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700" opacity="0.75">${escapeHtml(aName)}'s Picks</text>
      <text x="${width / 2}" y="22" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700" opacity="0.85">Shared Exact Hubs</text>
      <text x="${width - 115}" y="22" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700" opacity="0.75">${escapeHtml(bName)}'s Picks</text>
    `;

    // Connect Exact hubs softly to left/right anchor markers
    exactList.forEach((em) => {
      const eNode = nodeByKey.get(`E:${em.norm}`);
      if (eNode) {
        svgHtml += `<line x1="40" y1="${eNode.y}" x2="${eNode.x}" y2="${eNode.y}" stroke="#8b5cf6" stroke-opacity="0.22" stroke-width="2" />`;
        svgHtml += `<line x1="${eNode.x}" y1="${eNode.y}" x2="${width - 40}" y2="${eNode.y}" stroke="#8b5cf6" stroke-opacity="0.22" stroke-width="2" />`;
      }
    });

    edges.forEach((edge, i) => {
      const cx1 = (edge.from.x + edge.to.x) / 2;
      const d = `M ${edge.from.x} ${edge.from.y} C ${cx1} ${edge.from.y}, ${cx1} ${edge.to.y}, ${edge.to.x} ${edge.to.y}`;
      svgHtml += `<path class="constellation-edge" data-edge-idx="${i}" d="${d}" fill="none" stroke="${edge.stroke}" stroke-width="2.2" stroke-opacity="0.65" stroke-dasharray="${edge.dash}" style="cursor:pointer" />`;
    });

    nodes.forEach((node, i) => {
      const radius = node.side === 'E' ? 11 : 8;
      const textAnchor = node.side === 'A' ? 'end' : node.side === 'B' ? 'start' : 'middle';
      const labelX = node.side === 'A' ? node.x - 14 : node.side === 'B' ? node.x + 14 : node.x;
      const labelY = node.side === 'E' ? node.y - 16 : node.y + 4;
      svgHtml += `
        <g class="constellation-node" data-node-idx="${i}" tabindex="0" role="button" aria-label="${escapeHtml(node.label)}">
          <circle cx="${node.x}" cy="${node.y}" r="${radius}" fill="${node.color}" stroke="#ffffff" stroke-width="2" />
          <text x="${labelX}" y="${labelY}" text-anchor="${textAnchor}" fill="currentColor" font-size="11.5" font-weight="600">${escapeHtml(node.label)}</text>
        </g>
      `;
    });

    svg.innerHTML = svgHtml;

    const inspectText = (title, body) => {
      if (!inspector) return;
      inspector.innerHTML = `<strong>${escapeHtml(title)}</strong><p style="font-size:0.9rem; margin-block-start:0.25rem">${escapeHtml(body)}</p>`;
    };

    svg.querySelectorAll('[data-edge-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const edge = edges[Number(el.getAttribute('data-edge-idx'))];
        if (edge) inspectText(edge.title, edge.why);
      });
    });

    svg.querySelectorAll('[data-node-idx]').forEach((el) => {
      const activate = () => {
        const node = nodes[Number(el.getAttribute('data-node-idx'))];
        if (!node) return;
        const connectedEdges = edges.filter((e) => e.from.key === node.key || e.to.key === node.key);
        svg.querySelectorAll('.constellation-edge').forEach((pathEl) => {
          const idx = Number(pathEl.getAttribute('data-edge-idx'));
          const isLinked = connectedEdges.some((ce) => edges.indexOf(ce) === idx);
          pathEl.setAttribute('stroke-opacity', isLinked ? '1' : '0.18');
          pathEl.setAttribute('stroke-width', isLinked ? '3.5' : '1.5');
        });

        if (node.side === 'E') {
          inspectText(`Exact Match: ${node.label}`, node.item.why);
        } else if (connectedEdges.length > 0) {
          inspectText(`${node.label} (${connectedEdges.length} connection${connectedEdges.length > 1 ? 's' : ''})`, connectedEdges[0].why);
        } else {
          const owner = node.side === 'A' ? aName : bName;
          const other = node.side === 'A' ? bName : aName;
          inspectText(`${owner}'s Unique Passion: ${node.label}`, `${owner} can introduce ${other} to ${node.label} for a fresh conversation thread.`);
        }
      };

      el.addEventListener('click', activate);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  /* ========================================================================
     3. CONVERSATION STARTER PAGE (conversation.html)
     ======================================================================== */
  function initConversationPage() {
    const root = document.querySelector('[data-page="conversation"]');
    if (!root) return;

    const { Storage, Matching, Questions } = TAT;
    const profiles = Storage.getProfiles();
    const emptyEl = document.getElementById('conv-empty');
    const contentEl = document.getElementById('conv-content');

    const hasEnough =
      (profiles.personA.name || '').trim() &&
      (profiles.personB.name || '').trim() &&
      profiles.personA.interests.length > 0 &&
      profiles.personB.interests.length > 0;

    if (!hasEnough) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      if (contentEl) contentEl.classList.add('hidden');
      const loadDemoBtn = document.getElementById('conv-load-demo');
      if (loadDemoBtn) {
        loadDemoBtn.addEventListener('click', () => {
          Storage.loadSamplePair('aaravMaya');
          global.location.reload();
        });
      }
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    if (contentEl) contentEl.classList.remove('hidden');

    const match = Matching.analyzeProfiles(profiles.personA, profiles.personB);
    Storage.saveMatchResult(match);

    let currentMode = Storage.getMode();
    let activeCategoryFilter = 'all';
    let savedQuestions = Storage.getSavedQuestions();
    let favouriteIds = Storage.getFavouriteIds();
    let journey = Storage.getJourney();
    let seenIds = new Set(Storage.getSeenIds());
    let activeDeck = Storage.getActiveDeck();

    // Ensure deck matches current mode and has 10 questions
    if (!activeDeck || activeDeck.mode !== currentMode || !Array.isArray(activeDeck.questions) || activeDeck.questions.length === 0) {
      activeDeck = Questions.generateDeck(match, currentMode, seenIds);
      activeDeck.questions.forEach((q) => seenIds.add(q.id));
      Storage.saveSeenIds(Array.from(seenIds));
      Storage.saveActiveDeck(activeDeck);
    }

    const pairBadge = document.getElementById('conv-pair-badge');
    if (pairBadge) {
      pairBadge.textContent = `${match.personA.name} & ${match.personB.name} • ${match.overlapPercent}% Overlap`;
    }

    const deckWrap = document.getElementById('questions-grid');
    const surpriseBox = document.getElementById('surprise-spotlight');
    const journeyWrap = document.getElementById('journey-panel');
    const savedWrap = document.getElementById('saved-panel');
    const journeyCountEl = document.getElementById('journey-count-badge');
    const savedCountEl = document.getElementById('saved-count-badge');

    function isSaved(id) {
      return savedQuestions.some((q) => q.id === id);
    }

    function isFavourite(id) {
      return favouriteIds.includes(id);
    }

    function isDiscussed(id) {
      return journey.discussed.some((d) => d.id === id);
    }

    function renderModeButtons() {
      document.querySelectorAll('[data-mode-btn]').forEach((btn) => {
        const m = btn.getAttribute('data-mode-btn');
        const active = m === currentMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function renderCategoryTabs() {
      const bar = document.getElementById('conv-category-tabs');
      if (!bar) return;
      const counts = {};
      activeDeck.questions.forEach((q) => {
        counts[q.category] = (counts[q.category] || 0) + 1;
      });
      const allBtn = `<button type="button" class="tab-btn ${activeCategoryFilter === 'all' ? 'is-active' : ''}" data-qcat="all">All (${activeDeck.questions.length})</button>`;
      const catBtns = Questions.QUESTION_CATEGORIES.map((c) => `
        <button type="button" class="tab-btn ${activeCategoryFilter === c.id ? 'is-active' : ''}" data-qcat="${c.id}">
          ${escapeHtml(c.label)} (${counts[c.id] || 0})
        </button>
      `).join('');
      bar.innerHTML = allBtn + catBtns;
    }

    function sourceBadgeClass(type) {
      if (type === 'exact') return 'badge-exact';
      if (type === 'related') return 'badge-related';
      if (type === 'discovery') return 'badge-discovery';
      return 'badge-neutral';
    }

    function renderQuestions() {
      if (!deckWrap) return;
      const list = activeCategoryFilter === 'all'
        ? activeDeck.questions
        : activeDeck.questions.filter((q) => q.category === activeCategoryFilter);

      deckWrap.innerHTML = list.map((q) => {
        const saved = isSaved(q.id);
        const fav = isFavourite(q.id);
        const discussed = isDiscussed(q.id);
        return `
          <article class="card question-card ${discussed ? 'is-discussed' : ''}" data-qid="${escapeHtml(q.id)}">
            <div class="stack-sm">
              <div class="cluster" style="justify-content: space-between;">
                <span class="badge badge-brand">${escapeHtml(q.categoryLabel)}</span>
                <span class="badge ${sourceBadgeClass(q.sourceType)}">${escapeHtml(q.sourceLabel)}</span>
              </div>
              <p class="question-text">${escapeHtml(q.text)}</p>
              <details>
                <summary style="cursor:pointer; font-size:0.85rem; font-weight:600; color:var(--brand-text);">
                  Why this question was generated
                </summary>
                <div class="why-box" style="margin-block-start:0.5rem;">
                  ${escapeHtml(q.whyGenerated)}
                </div>
              </details>
            </div>
            <div class="question-actions">
              <div class="cluster" style="gap:0.4rem;">
                <button type="button" class="action-icon-btn ${saved ? 'is-active' : ''}" data-action="save" data-qid="${escapeHtml(q.id)}" aria-pressed="${saved}">
                  <span>${saved ? 'Saved' : 'Save'}</span>
                </button>
                <button type="button" class="action-icon-btn is-fav ${fav ? 'is-active' : ''}" data-action="fav" data-qid="${escapeHtml(q.id)}" aria-pressed="${fav}">
                  <span aria-hidden="true">${fav ? '★' : '☆'}</span>
                  <span>${fav ? 'Favourited' : 'Favourite'}</span>
                </button>
                <button type="button" class="action-icon-btn ${discussed ? 'is-active' : ''}" data-action="discuss" data-qid="${escapeHtml(q.id)}" aria-pressed="${discussed}">
                  <span>${discussed ? '✓ Discussed' : 'Mark Discussed'}</span>
                </button>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-action="skip" data-qid="${escapeHtml(q.id)}">
                Skip →
              </button>
            </div>
          </article>
        `;
      }).join('');
    }

    function renderJourneyAndSaved() {
      if (journeyCountEl) journeyCountEl.textContent = String(journey.discussed.length);
      if (savedCountEl) savedCountEl.textContent = String(savedQuestions.length);

      if (journeyWrap) {
        if (journey.discussed.length === 0) {
          journeyWrap.innerHTML = `<p class="field-hint">Mark questions as <strong>Discussed</strong> as you talk to track your Conversation Journey and explored topics.</p>`;
        } else {
          const topicsHtml = journey.topics.map((t) => `<span class="badge badge-exact">${escapeHtml(t)}</span>`).join('');
          const listHtml = journey.discussed.slice().reverse().map((item) => `
            <li class="card-subtle stack-sm">
              <div class="cluster" style="justify-content:space-between;">
                <span class="badge badge-neutral">${escapeHtml(item.categoryLabel)} • ${escapeHtml(item.topicName)}</span>
                <span class="field-hint">${new Date(item.discussedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p style="font-size:0.95rem; color:var(--text-primary); font-weight:500;">${escapeHtml(item.text)}</p>
            </li>
          `).join('');
          journeyWrap.innerHTML = `
            <div class="stack-md">
              <div>
                <h3 style="font-size:0.95rem; margin-block-end:0.5rem;">Topics Explored (${journey.topics.length})</h3>
                <div class="cluster">${topicsHtml}</div>
              </div>
              <div>
                <div class="cluster" style="justify-content:space-between; margin-block-end:0.5rem;">
                  <h3 style="font-size:0.95rem;">Questions Explored (${journey.discussed.length})</h3>
                  <button type="button" class="btn btn-ghost btn-sm" id="clear-journey-btn">Clear Journey</button>
                </div>
                <ul class="stack-sm">${listHtml}</ul>
              </div>
            </div>
          `;
        }
      }

      if (savedWrap) {
        if (savedQuestions.length === 0) {
          savedWrap.innerHTML = `<p class="field-hint">No saved questions yet. Click <strong>Save</strong> or <strong>Favourite</strong> on any starter card to keep it here across refreshes.</p>`;
        } else {
          savedWrap.innerHTML = `
            <div class="stack-sm">
              <div class="cluster" style="justify-content:space-between; margin-block-end:0.25rem;">
                <span class="field-hint">${savedQuestions.length} saved • ${favouriteIds.length} favourited</span>
                <button type="button" class="btn btn-secondary btn-sm" id="copy-saved-btn">Copy All Saved</button>
              </div>
              <ul class="stack-sm">
                ${savedQuestions.map((q) => {
                  const fav = isFavourite(q.id);
                  return `
                    <li class="card-subtle stack-sm">
                      <div class="cluster" style="justify-content:space-between;">
                        <span class="badge badge-brand">${escapeHtml(q.categoryLabel)}</span>
                        <div class="cluster" style="gap:0.35rem;">
                          <button type="button" class="action-icon-btn is-fav ${fav ? 'is-active' : ''}" data-saved-fav="${escapeHtml(q.id)}" aria-label="Toggle favourite">${fav ? '★' : '☆'}</button>
                          <button type="button" class="action-icon-btn" data-saved-remove="${escapeHtml(q.id)}" aria-label="Remove saved question">Remove</button>
                        </div>
                      </div>
                      <p style="font-size:0.95rem; color:var(--text-primary); font-weight:500;">${escapeHtml(q.text)}</p>
                      <span class="field-hint">${escapeHtml(q.sourceLabel)}</span>
                    </li>
                  `;
                }).join('')}
              </ul>
            </div>
          `;
        }
      }
    }

    function regenerateDeck(modeToUse) {
      currentMode = modeToUse;
      Storage.saveMode(currentMode);
      const nextDeck = Questions.generateDeck(match, currentMode, seenIds);
      if (nextDeck.poolReset) {
        seenIds = new Set();
      }
      nextDeck.questions.forEach((q) => seenIds.add(q.id));
      Storage.saveSeenIds(Array.from(seenIds));
      activeDeck = nextDeck;
      Storage.saveActiveDeck(activeDeck);
      renderModeButtons();
      renderCategoryTabs();
      renderQuestions();
    }

    // Mode switching
    document.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode-btn');
        if (mode !== currentMode) {
          regenerateDeck(mode);
          UI.showToast(`Switched to ${Questions.MODES[mode].label}`);
        }
      });
    });

    // Generate more
    const genMoreBtn = document.getElementById('generate-more-btn');
    if (genMoreBtn) {
      genMoreBtn.addEventListener('click', () => {
        regenerateDeck(currentMode);
        UI.showToast('Generated 10 fresh personalized starters!');
      });
    }

    // Surprise Me (Advanced Feature 5)
    const surpriseBtn = document.getElementById('surprise-me-btn');
    if (surpriseBtn && surpriseBox) {
      surpriseBtn.addEventListener('click', () => {
        const q = Questions.generateSurpriseQuestion(match, Array.from(seenIds));
        if (!q) return;
        seenIds.add(q.id);
        Storage.saveSeenIds(Array.from(seenIds));
        surpriseBox.classList.remove('hidden');
        surpriseBox.innerHTML = `
          <div class="cluster" style="justify-content:space-between;">
            <span class="badge badge-discovery">Surprise Me Spotlight</span>
            <button type="button" class="btn btn-ghost btn-sm" id="close-surprise-btn">Dismiss</button>
          </div>
          <p class="question-text">${escapeHtml(q.text)}</p>
          <p class="field-hint"><strong>Why this surprised us:</strong> ${escapeHtml(q.surpriseNote)}</p>
        `;
        const closeBtn = document.getElementById('close-surprise-btn');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => surpriseBox.classList.add('hidden'));
        }
        surpriseBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    // Category filter tabs
    const catBar = document.getElementById('conv-category-tabs');
    if (catBar) {
      catBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-qcat]');
        if (!btn) return;
        activeCategoryFilter = btn.getAttribute('data-qcat');
        renderCategoryTabs();
        renderQuestions();
      });
    }

    // Card actions (Save, Favourite, Mark Discussed, Skip)
    if (deckWrap) {
      deckWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const qid = btn.getAttribute('data-qid');
        const qIndex = activeDeck.questions.findIndex((item) => item.id === qid);
        if (qIndex < 0) return;
        const qObj = activeDeck.questions[qIndex];

        if (action === 'save') {
          if (isSaved(qid)) {
            savedQuestions = savedQuestions.filter((item) => item.id !== qid);
            UI.showToast('Removed from Saved Questions.');
          } else {
            savedQuestions.push(qObj);
            UI.showToast('Saved question!');
          }
          Storage.saveSavedQuestions(savedQuestions);
          renderQuestions();
          renderJourneyAndSaved();
        } else if (action === 'fav') {
          if (isFavourite(qid)) {
            favouriteIds = favouriteIds.filter((id) => id !== qid);
          } else {
            favouriteIds.push(qid);
            if (!isSaved(qid)) {
              savedQuestions.push(qObj);
              Storage.saveSavedQuestions(savedQuestions);
            }
            UI.showToast('Added to Favourites!');
          }
          Storage.saveFavouriteIds(favouriteIds);
          renderQuestions();
          renderJourneyAndSaved();
        } else if (action === 'discuss') {
          if (isDiscussed(qid)) {
            journey.discussed = journey.discussed.filter((d) => d.id !== qid);
          } else {
            journey.discussed.push({
              id: qObj.id,
              text: qObj.text,
              categoryLabel: qObj.categoryLabel,
              topicName: qObj.topicName,
              discussedAt: new Date().toISOString()
            });
            if (qObj.topicName && !journey.topics.includes(qObj.topicName)) {
              journey.topics.push(qObj.topicName);
            }
            UI.showToast('Logged to your Conversation Journey!');
          }
          Storage.saveJourney(journey);
          renderQuestions();
          renderJourneyAndSaved();
        } else if (action === 'skip') {
          const exclude = Array.from(seenIds).concat(activeDeck.questions.map((x) => x.id));
          const replacement = Questions.generateReplacement(match, currentMode, qObj.category, exclude);
          if (replacement) {
            activeDeck.questions[qIndex] = replacement;
            seenIds.add(replacement.id);
            Storage.saveSeenIds(Array.from(seenIds));
            Storage.saveActiveDeck(activeDeck);
            renderQuestions();
            UI.showToast('Swapped in a fresh question.');
          }
        }
      });
    }

    // Journey & Saved interactions
    root.addEventListener('click', (e) => {
      if (e.target.id === 'clear-journey-btn') {
        journey = { discussed: [], topics: [] };
        Storage.saveJourney(journey);
        renderQuestions();
        renderJourneyAndSaved();
        UI.showToast('Conversation Journey cleared.');
      } else if (e.target.id === 'copy-saved-btn') {
        const text = savedQuestions.map((q, idx) => `${idx + 1}. [${q.categoryLabel}] ${q.text}`).join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => UI.showToast('Copied saved questions to clipboard!'));
        } else {
          UI.showToast('Copy unavailable in this browser context.');
        }
      }

      const favBtn = e.target.closest('[data-saved-fav]');
      if (favBtn) {
        const id = favBtn.getAttribute('data-saved-fav');
        if (isFavourite(id)) {
          favouriteIds = favouriteIds.filter((x) => x !== id);
        } else {
          favouriteIds.push(id);
        }
        Storage.saveFavouriteIds(favouriteIds);
        renderQuestions();
        renderJourneyAndSaved();
      }

      const remBtn = e.target.closest('[data-saved-remove]');
      if (remBtn) {
        const id = remBtn.getAttribute('data-saved-remove');
        savedQuestions = savedQuestions.filter((x) => x.id !== id);
        favouriteIds = favouriteIds.filter((x) => x !== id);
        Storage.saveSavedQuestions(savedQuestions);
        Storage.saveFavouriteIds(favouriteIds);
        renderQuestions();
        renderJourneyAndSaved();
      }
    });

    renderModeButtons();
    renderCategoryTabs();
    renderQuestions();
    renderJourneyAndSaved();
  }

  /* ========================================================================
     4. ABOUT PAGE (about.html)
     ======================================================================== */
  function initAboutPage() {
    const root = document.querySelector('[data-page="about"]');
    if (!root) return;

    const { Storage } = TAT;
    const statsEl = document.getElementById('about-storage-stats');
    const renderStats = () => {
      if (!statsEl) return;
      const s = Storage.getStorageStats();
      statsEl.textContent = `Profiles active: ${s.hasProfiles ? 'Yes' : 'No'} • Saved questions: ${s.savedCount} • Discussed: ${s.discussedCount} • Local storage used: ${s.approxKB} KB`;
    };

    const loadDemoBtn = document.getElementById('about-load-demo');
    if (loadDemoBtn) {
      loadDemoBtn.addEventListener('click', () => {
        Storage.loadSamplePair('aaravMaya');
        renderStats();
        UI.showToast('Sample pair loaded into browser storage!');
      });
    }

    const resetBtn = document.getElementById('about-reset-data');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Storage.resetAllData();
        renderStats();
        UI.showToast('All local browser data cleared.');
      });
    }

    renderStats();
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    if (TAT.Theme) TAT.Theme.initTheme();
    UI.initNavigation();
    initLandingPage();
    if (TAT.Profiles) TAT.Profiles.initProfilesPage();
    initOverlapPage();
    initConversationPage();
    initAboutPage();
  });
})(window);
