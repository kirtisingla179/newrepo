/**
 * Talk About This — Two-User Profile Builder Controller
 * Handles independent interest entry, custom chips, explore wishlist,
 * privacy mode, live overlap preview, validation, and persistence.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});

  function initProfilesPage() {
    const root = document.querySelector('[data-page="profiles"]');
    if (!root) return;

    const { Storage, Matching, UI } = TAT;
    let profiles = Storage.getProfiles();

    const state = {
      personA: {
        activeCategory: 'all',
        pickMode: 'interests', // 'interests' | 'explore'
        hidden: false
      },
      personB: {
        activeCategory: 'all',
        pickMode: 'interests',
        hidden: false
      }
    };

    const form = document.getElementById('profiles-form');
    const livePercentEl = document.getElementById('live-overlap-percent');
    const liveStatsEl = document.getElementById('live-overlap-stats');
    const validationSummaryEl = document.getElementById('profiles-validation-summary');
    const resetDialog = document.getElementById('reset-profiles-dialog');

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function persistAndPreview() {
      Storage.saveProfiles(profiles);
      const match = Matching.analyzeProfiles(profiles.personA, profiles.personB);
      Storage.saveMatchResult(match);
      // Clear cached question deck so conversation page reflects updated interests
      Storage.saveActiveDeck(null);

      if (livePercentEl) {
        livePercentEl.textContent = `${match.overlapPercent}%`;
      }
      if (liveStatsEl) {
        liveStatsEl.textContent = `${match.exactMatches.length} exact • ${match.relatedMatches.length} related • ${match.discoveryOpportunities.length} discovery`;
      }
    }

    function renderPersonCard(personKey) {
      const card = document.getElementById(`card-${personKey}`);
      if (!card) return;

      const profile = profiles[personKey];
      const uiState = state[personKey];
      const label = personKey === 'personA' ? 'Person A' : 'Person B';

      // Sync name input
      const nameInput = card.querySelector(`[data-name-input="${personKey}"]`);
      if (nameInput && nameInput.value !== profile.name) {
        nameInput.value = profile.name;
      }

      // Sync avatar initial & header count
      const avatarEl = card.querySelector(`[data-avatar="${personKey}"]`);
      if (avatarEl) {
        const trimmed = (profile.name || '').trim();
        avatarEl.textContent = trimmed ? trimmed[0].toUpperCase() : (personKey === 'personA' ? 'A' : 'B');
      }

      const countEl = card.querySelector(`[data-count="${personKey}"]`);
      if (countEl) {
        countEl.textContent = `${profile.interests.length} interests • ${profile.explore.length} to explore`;
      }

      // Privacy toggle
      const privacyBtn = card.querySelector(`[data-privacy-toggle="${personKey}"]`);
      const bodyEl = card.querySelector(`[data-card-body="${personKey}"]`);
      const maskEl = card.querySelector(`[data-privacy-mask="${personKey}"]`);
      if (privacyBtn && bodyEl && maskEl) {
        privacyBtn.setAttribute('aria-pressed', String(uiState.hidden));
        privacyBtn.textContent = uiState.hidden ? 'Show Picks' : 'Hide Picks';
        bodyEl.classList.toggle('hidden', uiState.hidden);
        maskEl.classList.toggle('hidden', !uiState.hidden);
      }

      // Mode buttons (Enjoy vs Want to Explore)
      card.querySelectorAll(`[data-pick-mode="${personKey}"]`).forEach((btn) => {
        const mode = btn.getAttribute('data-mode-val');
        const active = uiState.pickMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Category tabs
      const tabsWrap = card.querySelector(`[data-cat-tabs="${personKey}"]`);
      if (tabsWrap) {
        const allTab = `<button type="button" class="tab-btn ${uiState.activeCategory === 'all' ? 'is-active' : ''}" data-cat-btn="${personKey}" data-cat="all" aria-pressed="${uiState.activeCategory === 'all'}">All (54)</button>`;
        const catTabs = Matching.CATEGORIES.map((c) => {
          const active = uiState.activeCategory === c.id;
          return `<button type="button" class="tab-btn ${active ? 'is-active' : ''}" data-cat-btn="${personKey}" data-cat="${c.id}" aria-pressed="${active}">${escapeHtml(c.short)}</button>`;
        }).join('');
        tabsWrap.innerHTML = allTab + catTabs;
      }

      // Predefined chip bank
      const chipBank = card.querySelector(`[data-chip-bank="${personKey}"]`);
      if (chipBank) {
        const filtered = uiState.activeCategory === 'all'
          ? Matching.PREDEFINED_INTERESTS
          : Matching.PREDEFINED_INTERESTS.filter((i) => i.category === uiState.activeCategory);

        const enjoyIds = new Set(profile.interests.map((i) => Matching.normalizeId(i.name)));
        const exploreIds = new Set(profile.explore.map((i) => Matching.normalizeId(i.name)));

        chipBank.innerHTML = filtered.map((item) => {
          const norm = Matching.normalizeId(item.name);
          const isEnjoy = enjoyIds.has(norm);
          const isExplore = exploreIds.has(norm);
          let cls = 'chip';
          let marker = '+';
          if (uiState.pickMode === 'interests' && isEnjoy) {
            cls += ' is-selected';
            marker = '✓';
          } else if (uiState.pickMode === 'explore' && isExplore) {
            cls += ' is-explore';
            marker = '★';
          } else if (isEnjoy) {
            cls += ' is-selected';
            marker = '✓';
          } else if (isExplore) {
            cls += ' is-explore';
            marker = '★';
          }
          const pressed = uiState.pickMode === 'interests' ? isEnjoy : isExplore;
          return `<button type="button" class="${cls}" data-predefined-chip="${personKey}" data-interest-id="${escapeHtml(item.id)}" aria-pressed="${pressed}">
            <span aria-hidden="true">${marker}</span>
            <span>${escapeHtml(item.name)}</span>
          </button>`;
        }).join('');
      }

      // Selected lists (Enjoyed + Want to Explore)
      const selectedEnjoyWrap = card.querySelector(`[data-selected-enjoy="${personKey}"]`);
      if (selectedEnjoyWrap) {
        if (profile.interests.length === 0) {
          selectedEnjoyWrap.innerHTML = `<span class="field-hint">No interests selected yet for ${escapeHtml(label)}. Pick at least 2 above or add your own.</span>`;
        } else {
          selectedEnjoyWrap.innerHTML = profile.interests.map((item) => {
            const catShort = Matching.getCategoryMeta(item.category).short;
            return `<span class="chip is-selected">
              <span>${escapeHtml(item.name)} <small style="opacity:0.82">(${escapeHtml(catShort)})</small></span>
              <button type="button" class="chip-remove" data-remove-chip="${personKey}" data-list="interests" data-norm="${escapeHtml(Matching.normalizeId(item.name))}" aria-label="Remove ${escapeHtml(item.name)}">×</button>
            </span>`;
          }).join('');
        }
      }

      const selectedExploreWrap = card.querySelector(`[data-selected-explore="${personKey}"]`);
      if (selectedExploreWrap) {
        if (profile.explore.length === 0) {
          selectedExploreWrap.innerHTML = `<span class="field-hint">Optional: switch to "Want to Explore" above to tag topics you’re curious to learn from the other person.</span>`;
        } else {
          selectedExploreWrap.innerHTML = profile.explore.map((item) => {
            return `<span class="chip is-explore">
              <span aria-hidden="true">★</span>
              <span>${escapeHtml(item.name)}</span>
              <button type="button" class="chip-remove" data-remove-chip="${personKey}" data-list="explore" data-norm="${escapeHtml(Matching.normalizeId(item.name))}" aria-label="Remove ${escapeHtml(item.name)} from explore list">×</button>
            </span>`;
          }).join('');
        }
      }
    }

    function toggleInterest(personKey, itemObj, listName) {
      const profile = profiles[personKey];
      const norm = Matching.normalizeId(itemObj.name);
      const targetList = profile[listName];
      const otherListName = listName === 'interests' ? 'explore' : 'interests';
      const idx = targetList.findIndex((x) => Matching.normalizeId(x.name) === norm);

      if (idx >= 0) {
        targetList.splice(idx, 1);
      } else {
        // Remove from opposite list if present so an item isn't both "already enjoy" and "want to explore"
        const otherIdx = profile[otherListName].findIndex((x) => Matching.normalizeId(x.name) === norm);
        if (otherIdx >= 0) {
          profile[otherListName].splice(otherIdx, 1);
        }
        targetList.push({
          id: itemObj.id || norm,
          name: itemObj.name,
          category: itemObj.category,
          custom: Boolean(itemObj.custom)
        });
      }

      clearPersonError(personKey, 'interests');
      persistAndPreview();
      renderPersonCard(personKey);
    }

    function addCustomInterest(personKey) {
      const card = document.getElementById(`card-${personKey}`);
      const input = card.querySelector(`[data-custom-input="${personKey}"]`);
      const catSelect = card.querySelector(`[data-custom-cat="${personKey}"]`);
      const errEl = card.querySelector(`[data-custom-error="${personKey}"]`);

      const raw = (input.value || '').trim();
      const category = catSelect ? catSelect.value : 'hobbies';

      if (raw.length < 2) {
        if (errEl) {
          errEl.textContent = 'Please enter at least 2 characters for a custom interest.';
          errEl.classList.remove('hidden');
        }
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }

      if (raw.length > 40) {
        if (errEl) {
          errEl.textContent = 'Please keep custom interests under 40 characters.';
          errEl.classList.remove('hidden');
        }
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }

      const norm = Matching.normalizeId(raw);
      const listName = state[personKey].pickMode;
      const exists = profiles[personKey][listName].some((x) => Matching.normalizeId(x.name) === norm);

      if (exists) {
        if (errEl) {
          errEl.textContent = `"${raw}" is already added.`;
          errEl.classList.remove('hidden');
        }
        input.setAttribute('aria-invalid', 'true');
        return;
      }

      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
      input.removeAttribute('aria-invalid');

      toggleInterest(personKey, { id: norm, name: raw, category, custom: true }, listName);
      input.value = '';
      UI.showToast(`Added "${raw}" to ${profiles[personKey].name || (personKey === 'personA' ? 'Person A' : 'Person B')}`);
    }

    function clearPersonError(personKey, field) {
      const el = document.querySelector(`[data-error-${field}="${personKey}"]`);
      if (el) {
        el.textContent = '';
        el.classList.add('hidden');
      }
    }

    function showPersonError(personKey, field, msg) {
      const el = document.querySelector(`[data-error-${field}="${personKey}"]`);
      if (el) {
        el.textContent = msg;
        el.classList.remove('hidden');
      }
    }

    function validateBothProfiles() {
      let valid = true;
      let firstInvalidFocus = null;
      const messages = [];

      ['personA', 'personB'].forEach((key) => {
        const label = key === 'personA' ? 'Person A' : 'Person B';
        const p = profiles[key];
        const nameInput = document.querySelector(`[data-name-input="${key}"]`);

        if (!(p.name || '').trim()) {
          valid = false;
          showPersonError(key, 'name', `Please enter ${label}'s name.`);
          if (nameInput) {
            nameInput.setAttribute('aria-invalid', 'true');
            nameInput.classList.add('user-invalid-fallback');
            if (!firstInvalidFocus) firstInvalidFocus = nameInput;
          }
          messages.push(`${label} needs a name`);
        } else {
          clearPersonError(key, 'name');
          if (nameInput) {
            nameInput.removeAttribute('aria-invalid');
            nameInput.classList.remove('user-invalid-fallback');
          }
        }

        if ((p.interests || []).length < 2) {
          valid = false;
          showPersonError(key, 'interests', `Select at least 2 interests for ${p.name || label} so we can find meaningful connections.`);
          messages.push(`${p.name || label} needs at least 2 interests`);
          if (!firstInvalidFocus && nameInput) firstInvalidFocus = nameInput;
        } else {
          clearPersonError(key, 'interests');
        }
      });

      if (validationSummaryEl) {
        if (!valid) {
          validationSummaryEl.textContent = `Almost ready: ${messages.join(' • ')}.`;
          validationSummaryEl.classList.remove('hidden');
        } else {
          validationSummaryEl.textContent = '';
          validationSummaryEl.classList.add('hidden');
        }
      }

      if (!valid && firstInvalidFocus) {
        firstInvalidFocus.focus();
      }
      return valid;
    }

    // Populate custom category <select> options
    document.querySelectorAll('[data-custom-cat]').forEach((select) => {
      select.innerHTML = Matching.CATEGORIES.map(
        (c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`
      ).join('');
    });

    // Event delegation across profile cards
    root.addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-cat-btn]');
      if (catBtn) {
        const key = catBtn.getAttribute('data-cat-btn');
        state[key].activeCategory = catBtn.getAttribute('data-cat');
        renderPersonCard(key);
        return;
      }

      const modeBtn = e.target.closest('[data-pick-mode]');
      if (modeBtn) {
        const key = modeBtn.getAttribute('data-pick-mode');
        state[key].pickMode = modeBtn.getAttribute('data-mode-val');
        renderPersonCard(key);
        return;
      }

      const chipBtn = e.target.closest('[data-predefined-chip]');
      if (chipBtn) {
        const key = chipBtn.getAttribute('data-predefined-chip');
        const id = chipBtn.getAttribute('data-interest-id');
        const item = Matching.PREDEFINED_INTERESTS.find((i) => i.id === id);
        if (item) {
          toggleInterest(key, item, state[key].pickMode);
        }
        return;
      }

      const removeBtn = e.target.closest('[data-remove-chip]');
      if (removeBtn) {
        const key = removeBtn.getAttribute('data-remove-chip');
        const listName = removeBtn.getAttribute('data-list');
        const norm = removeBtn.getAttribute('data-norm');
        const idx = profiles[key][listName].findIndex((x) => Matching.normalizeId(x.name) === norm);
        if (idx >= 0) {
          profiles[key][listName].splice(idx, 1);
          persistAndPreview();
          renderPersonCard(key);
        }
        return;
      }

      const customAddBtn = e.target.closest('[data-custom-add]');
      if (customAddBtn) {
        addCustomInterest(customAddBtn.getAttribute('data-custom-add'));
        return;
      }

      const privacyBtn = e.target.closest('[data-privacy-toggle]');
      if (privacyBtn) {
        const key = privacyBtn.getAttribute('data-privacy-toggle');
        state[key].hidden = !state[key].hidden;
        renderPersonCard(key);
        return;
      }

      const unmaskBtn = e.target.closest('[data-unmask-btn]');
      if (unmaskBtn) {
        const key = unmaskBtn.getAttribute('data-unmask-btn');
        state[key].hidden = false;
        renderPersonCard(key);
      }
    });

    // Name inputs & Enter key in custom inputs
    ['personA', 'personB'].forEach((key) => {
      const nameInput = document.querySelector(`[data-name-input="${key}"]`);
      if (nameInput) {
        nameInput.addEventListener('input', () => {
          profiles[key].name = nameInput.value;
          if (nameInput.value.trim()) {
            clearPersonError(key, 'name');
            nameInput.setAttribute('aria-invalid', 'false');
            nameInput.classList.remove('user-invalid-fallback');
          }
          persistAndPreview();
          const avatarEl = document.querySelector(`[data-avatar="${key}"]`);
          if (avatarEl) {
            const t = nameInput.value.trim();
            avatarEl.textContent = t ? t[0].toUpperCase() : (key === 'personA' ? 'A' : 'B');
          }
        });
        nameInput.addEventListener('blur', () => {
          if (!nameInput.value.trim()) {
            nameInput.setAttribute('aria-invalid', 'true');
          }
        });
      }

      const customInput = document.querySelector(`[data-custom-input="${key}"]`);
      if (customInput) {
        customInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addCustomInterest(key);
          }
        });
      }
    });

    // Load sample pairs
    document.querySelectorAll('[data-load-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pairKey = btn.getAttribute('data-load-sample');
        profiles = Storage.loadSamplePair(pairKey);
        state.personA.hidden = false;
        state.personB.hidden = false;
        if (validationSummaryEl) validationSummaryEl.classList.add('hidden');
        clearPersonError('personA', 'name');
        clearPersonError('personA', 'interests');
        clearPersonError('personB', 'name');
        clearPersonError('personB', 'interests');
        renderPersonCard('personA');
        renderPersonCard('personB');
        persistAndPreview();
        UI.showToast(`Loaded sample pair: ${profiles.personA.name} & ${profiles.personB.name}`);
      });
    });

    // Reset modal
    const openResetBtn = document.getElementById('open-reset-btn');
    if (openResetBtn && resetDialog) {
      openResetBtn.addEventListener('click', () => {
        resetDialog.showModal();
      });
      const confirmResetBtn = document.getElementById('confirm-reset-btn');
      if (confirmResetBtn) {
        confirmResetBtn.addEventListener('click', () => {
          Storage.resetAllData();
          profiles = Storage.getProfiles();
          state.personA.hidden = false;
          state.personB.hidden = false;
          renderPersonCard('personA');
          renderPersonCard('personB');
          persistAndPreview();
          resetDialog.close();
          UI.showToast('All demo profiles and saved data cleared.');
        });
      }
    }

    // Form submission -> validate -> analyze -> overlap.html
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateBothProfiles()) return;

        profiles.personA.name = profiles.personA.name.trim();
        profiles.personB.name = profiles.personB.name.trim();
        Storage.saveProfiles(profiles);
        const result = Matching.analyzeProfiles(profiles.personA, profiles.personB);
        Storage.saveMatchResult(result);
        Storage.saveSeenIds([]);
        Storage.saveActiveDeck(null);
        global.location.href = 'overlap.html';
      });
    }

    // Initial render
    renderPersonCard('personA');
    renderPersonCard('personB');
    persistAndPreview();
  }

  TAT.Profiles = { initProfilesPage };
})(window);
