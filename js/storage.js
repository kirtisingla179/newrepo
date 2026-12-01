/**
 * Talk About This — LocalStorage Persistence Layer
 * Stores user profiles, matching results, saved/favourited questions,
 * conversation history/journey, seen question IDs, and theme preference.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});

  const KEYS = {
    PROFILES: 'tat_profiles_v1',
    MATCH_RESULT: 'tat_match_result_v1',
    SAVED_QUESTIONS: 'tat_saved_questions_v1',
    FAVOURITE_IDS: 'tat_favourite_ids_v1',
    JOURNEY: 'tat_conversation_journey_v1',
    SEEN_IDS: 'tat_seen_question_ids_v1',
    ACTIVE_DECK: 'tat_active_deck_v1',
    MODE: 'tat_conversation_mode_v1',
    THEME: 'color-scheme'
  };

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function createEmptyProfile(label) {
    return {
      name: '',
      interests: [], // Array of { id, name, category, custom? }
      explore: []    // Array of { id, name, category, custom? }
    };
  }

  const SAMPLE_PAIRS = {
    aaravMaya: {
      label: 'Aarav & Maya (Creative Explorers)',
      personA: {
        name: 'Aarav',
        interests: [
          { id: 'cricket', name: 'Cricket', category: 'sports' },
          { id: 'photography', name: 'Photography', category: 'hobbies' },
          { id: 'specialty-coffee', name: 'Specialty Coffee', category: 'food' },
          { id: 'indie-alternative', name: 'Indie & Alternative', category: 'music' },
          { id: 'hiking-mountains', name: 'Hiking & Mountains', category: 'travel' },
          { id: 'ai-machine-learning', name: 'AI & Machine Learning', category: 'technology' },
          { id: 'psychology-behavior', name: 'Psychology & Human Behavior', category: 'topics' }
        ],
        explore: [
          { id: 'filmmaking-cinema', name: 'Filmmaking & Indie Cinema', category: 'movies' },
          { id: 'baking-desserts', name: 'Baking & Desserts', category: 'food' }
        ]
      },
      personB: {
        name: 'Maya',
        interests: [
          { id: 'football', name: 'Football', category: 'sports' },
          { id: 'filmmaking-cinema', name: 'Filmmaking & Indie Cinema', category: 'movies' },
          { id: 'specialty-coffee', name: 'Specialty Coffee', category: 'food' },
          { id: 'indie-alternative', name: 'Indie & Alternative', category: 'music' },
          { id: 'camping-stargazing', name: 'Camping & Stargazing', category: 'travel' },
          { id: 'sci-fi-cyberpunk', name: 'Sci-Fi & Cyberpunk', category: 'movies' },
          { id: 'books-storytelling', name: 'Books & Storytelling', category: 'topics' }
        ],
        explore: [
          { id: 'photography', name: 'Photography', category: 'hobbies' },
          { id: 'hiking-mountains', name: 'Hiking & Mountains', category: 'travel' }
        ]
      }
    },
    rohanZoya: {
      label: 'Rohan & Zoya (Tech & Culture)',
      personA: {
        name: 'Rohan',
        interests: [
          { id: 'web-app-design', name: 'Web & App Design', category: 'technology' },
          { id: 'board-games', name: 'Board Games', category: 'hobbies' },
          { id: 'street-food', name: 'Street Food', category: 'food' },
          { id: 'lo-fi-chill', name: 'Lo-Fi & Chill Beats', category: 'music' },
          { id: 'documentaries', name: 'Documentaries', category: 'movies' },
          { id: 'sustainability-climate', name: 'Sustainability & Climate', category: 'passions' }
        ],
        explore: [
          { id: 'solo-backpacking', name: 'Solo Backpacking', category: 'travel' },
          { id: 'home-cooking', name: 'Home Cooking', category: 'food' }
        ]
      },
      personB: {
        name: 'Zoya',
        interests: [
          { id: 'sketching-painting', name: 'Sketching & Painting', category: 'hobbies' },
          { id: 'chess-strategy', name: 'Chess & Strategy', category: 'sports' },
          { id: 'street-food', name: 'Street Food', category: 'food' },
          { id: 'solo-backpacking', name: 'Solo Backpacking', category: 'travel' },
          { id: 'history-civilizations', name: 'History & Civilizations', category: 'topics' },
          { id: 'volunteering-community', name: 'Volunteering & Community', category: 'passions' }
        ],
        explore: [
          { id: 'web-app-design', name: 'Web & App Design', category: 'technology' },
          { id: 'documentaries', name: 'Documentaries', category: 'movies' }
        ]
      }
    }
  };

  function getProfiles() {
    const stored = safeRead(KEYS.PROFILES, null);
    if (!stored || !stored.personA || !stored.personB) {
      return {
        personA: createEmptyProfile('Person A'),
        personB: createEmptyProfile('Person B')
      };
    }
    return stored;
  }

  function saveProfiles(profiles) {
    return safeWrite(KEYS.PROFILES, profiles);
  }

  function getMatchResult() {
    return safeRead(KEYS.MATCH_RESULT, null);
  }

  function saveMatchResult(result) {
    return safeWrite(KEYS.MATCH_RESULT, result);
  }

  function getSavedQuestions() {
    return safeRead(KEYS.SAVED_QUESTIONS, []);
  }

  function saveSavedQuestions(list) {
    return safeWrite(KEYS.SAVED_QUESTIONS, list);
  }

  function getFavouriteIds() {
    return safeRead(KEYS.FAVOURITE_IDS, []);
  }

  function saveFavouriteIds(ids) {
    return safeWrite(KEYS.FAVOURITE_IDS, ids);
  }

  function getJourney() {
    return safeRead(KEYS.JOURNEY, { discussed: [], topics: [] });
  }

  function saveJourney(journey) {
    return safeWrite(KEYS.JOURNEY, journey);
  }

  function getSeenIds() {
    return safeRead(KEYS.SEEN_IDS, []);
  }

  function saveSeenIds(ids) {
    return safeWrite(KEYS.SEEN_IDS, ids);
  }

  function getActiveDeck() {
    return safeRead(KEYS.ACTIVE_DECK, null);
  }

  function saveActiveDeck(deck) {
    return safeWrite(KEYS.ACTIVE_DECK, deck);
  }

  function getMode() {
    const m = safeRead(KEYS.MODE, 'light');
    return ['light', 'deep', 'surprise'].includes(m) ? m : 'light';
  }

  function saveMode(mode) {
    return safeWrite(KEYS.MODE, mode);
  }

  function loadSamplePair(pairKey) {
    const sample = SAMPLE_PAIRS[pairKey] || SAMPLE_PAIRS.aaravMaya;
    const profiles = {
      personA: JSON.parse(JSON.stringify(sample.personA)),
      personB: JSON.parse(JSON.stringify(sample.personB))
    };
    saveProfiles(profiles);
    if (TAT.Matching && typeof TAT.Matching.analyzeProfiles === 'function') {
      const result = TAT.Matching.analyzeProfiles(profiles.personA, profiles.personB);
      saveMatchResult(result);
    }
    // Reset active deck & seen IDs so fresh questions generate for the new pair
    saveSeenIds([]);
    saveActiveDeck(null);
    return profiles;
  }

  function resetAllData() {
    Object.keys(KEYS).forEach((k) => {
      if (k !== 'THEME') {
        try {
          global.localStorage.removeItem(KEYS[k]);
        } catch (err) {
          // ignore
        }
      }
    });
  }

  function getStorageStats() {
    const profiles = getProfiles();
    const saved = getSavedQuestions();
    const favs = getFavouriteIds();
    const journey = getJourney();
    let totalBytes = 0;
    Object.values(KEYS).forEach((k) => {
      const val = global.localStorage.getItem(k);
      if (val) totalBytes += val.length * 2;
    });
    return {
      hasProfiles: Boolean(
        profiles.personA.name &&
        profiles.personB.name &&
        profiles.personA.interests.length > 0 &&
        profiles.personB.interests.length > 0
      ),
      savedCount: saved.length,
      favCount: favs.length,
      discussedCount: journey.discussed.length,
      topicsCoveredCount: journey.topics.length,
      approxKB: (totalBytes / 1024).toFixed(2)
    };
  }

  TAT.Storage = {
    KEYS,
    SAMPLE_PAIRS,
    createEmptyProfile,
    getProfiles,
    saveProfiles,
    getMatchResult,
    saveMatchResult,
    getSavedQuestions,
    saveSavedQuestions,
    getFavouriteIds,
    saveFavouriteIds,
    getJourney,
    saveJourney,
    getSeenIds,
    saveSeenIds,
    getActiveDeck,
    saveActiveDeck,
    getMode,
    saveMode,
    loadSamplePair,
    resetAllData,
    getStorageStats
  };
})(window);
