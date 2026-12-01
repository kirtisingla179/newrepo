/**
 * Talk About This — Interest Catalog & Rule-Based Matching Engine
 * Identifies Exact Matches, Related Matches (via conceptual clusters & categories),
 * Discovery Opportunities, Mutual Discovery, Category-wise Overlap, and Overlap %.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});

  const CATEGORIES = [
    { id: 'hobbies', label: 'Hobbies', short: 'Hobbies' },
    { id: 'music', label: 'Favourite Music', short: 'Music' },
    { id: 'movies', label: 'Movies & TV Shows', short: 'Movies & TV' },
    { id: 'sports', label: 'Sports', short: 'Sports' },
    { id: 'travel', label: 'Travel Interests', short: 'Travel' },
    { id: 'food', label: 'Food Preferences', short: 'Food' },
    { id: 'technology', label: 'Technology Interests', short: 'Tech' },
    { id: 'passions', label: 'Personal Passions', short: 'Passions' },
    { id: 'topics', label: 'Topics to Discuss', short: 'Topics' }
  ];

  // 54 curated predefined interests across 9 categories (6 per category)
  // Each includes semantic cluster tags for cross-category related matching.
  const PREDEFINED_INTERESTS = [
    // 1. Hobbies
    { id: 'photography', name: 'Photography', category: 'hobbies', clusters: ['visual-creativity', 'design-aesthetics', 'exploration'] },
    { id: 'sketching-painting', name: 'Sketching & Painting', category: 'hobbies', clusters: ['visual-creativity', 'design-aesthetics', 'calm-reflection'] },
    { id: 'gardening', name: 'Gardening', category: 'hobbies', clusters: ['conscious-living', 'calm-reflection'] },
    { id: 'board-games', name: 'Board Games', category: 'hobbies', clusters: ['strategy-play'] },
    { id: 'journaling', name: 'Journaling', category: 'hobbies', clusters: ['calm-reflection', 'storytelling'] },
    { id: 'diy-crafts', name: 'DIY & Crafts', category: 'hobbies', clusters: ['design-aesthetics', 'hands-on-making'] },

    // 2. Favourite Music
    { id: 'indie-alternative', name: 'Indie & Alternative', category: 'music', clusters: ['sound-rhythm', 'storytelling'] },
    { id: 'lo-fi-chill', name: 'Lo-Fi & Chill Beats', category: 'music', clusters: ['sound-rhythm', 'calm-reflection'] },
    { id: 'classical-instrumental', name: 'Classical & Instrumental', category: 'music', clusters: ['sound-rhythm', 'calm-reflection'] },
    { id: 'pop-synth', name: 'Pop & Synth', category: 'music', clusters: ['sound-rhythm', 'pop-culture'] },
    { id: 'hip-hop-rap', name: 'Hip-Hop & Rap', category: 'music', clusters: ['sound-rhythm', 'storytelling', 'pop-culture'] },
    { id: 'live-concerts', name: 'Live Concerts & Festivals', category: 'music', clusters: ['sound-rhythm', 'culture-exploration'] },

    // 3. Movies & TV Shows
    { id: 'sci-fi-cyberpunk', name: 'Sci-Fi & Cyberpunk', category: 'movies', clusters: ['futurism-tech', 'storytelling'] },
    { id: 'documentaries', name: 'Documentaries', category: 'movies', clusters: ['curiosity-nonfiction', 'storytelling'] },
    { id: 'mystery-thrillers', name: 'Mystery & Thrillers', category: 'movies', clusters: ['storytelling', 'strategy-play'] },
    { id: 'anime-animation', name: 'Anime & Animation', category: 'movies', clusters: ['visual-creativity', 'storytelling', 'pop-culture'] },
    { id: 'comedy-sitcoms', name: 'Comedy Sitcoms', category: 'movies', clusters: ['pop-culture', 'storytelling'] },
    { id: 'filmmaking-cinema', name: 'Filmmaking & Indie Cinema', category: 'movies', clusters: ['visual-creativity', 'storytelling'] },

    // 4. Sports
    { id: 'cricket', name: 'Cricket', category: 'sports', clusters: ['team-sports', 'strategy-play'] },
    { id: 'football', name: 'Football', category: 'sports', clusters: ['team-sports'] },
    { id: 'badminton', name: 'Badminton', category: 'sports', clusters: ['team-sports', 'active-movement'] },
    { id: 'running-athletics', name: 'Running & Athletics', category: 'sports', clusters: ['active-movement', 'exploration'] },
    { id: 'cycling', name: 'Cycling', category: 'sports', clusters: ['active-movement', 'exploration'] },
    { id: 'chess-strategy', name: 'Chess & Strategy', category: 'sports', clusters: ['strategy-play'] },

    // 5. Travel Interests
    { id: 'hiking-mountains', name: 'Hiking & Mountains', category: 'travel', clusters: ['exploration', 'active-movement'] },
    { id: 'road-trips', name: 'Road Trips', category: 'travel', clusters: ['exploration', 'sound-rhythm'] },
    { id: 'solo-backpacking', name: 'Solo Backpacking', category: 'travel', clusters: ['exploration', 'culture-exploration'] },
    { id: 'beach-coastal', name: 'Beach & Coastal', category: 'travel', clusters: ['exploration', 'calm-reflection'] },
    { id: 'cultural-heritage', name: 'Cultural & Heritage Cities', category: 'travel', clusters: ['culture-exploration', 'curiosity-nonfiction'] },
    { id: 'camping-stargazing', name: 'Camping & Stargazing', category: 'travel', clusters: ['exploration', 'cosmos-sky'] },

    // 6. Food Preferences
    { id: 'street-food', name: 'Street Food', category: 'food', clusters: ['culinary-craft', 'culture-exploration'] },
    { id: 'specialty-coffee', name: 'Specialty Coffee', category: 'food', clusters: ['culinary-craft', 'calm-reflection'] },
    { id: 'home-cooking', name: 'Home Cooking', category: 'food', clusters: ['culinary-craft', 'hands-on-making'] },
    { id: 'baking-desserts', name: 'Baking & Desserts', category: 'food', clusters: ['culinary-craft', 'hands-on-making'] },
    { id: 'spicy-cuisine', name: 'Spicy Cuisine', category: 'food', clusters: ['culinary-craft'] },
    { id: 'plant-based-vegan', name: 'Plant-Based & Vegan', category: 'food', clusters: ['culinary-craft', 'conscious-living'] },

    // 7. Technology Interests
    { id: 'ai-machine-learning', name: 'AI & Machine Learning', category: 'technology', clusters: ['futurism-tech', 'curiosity-nonfiction'] },
    { id: 'web-app-design', name: 'Web & App Design', category: 'technology', clusters: ['design-aesthetics', 'hands-on-making'] },
    { id: 'gaming-esports', name: 'Gaming & Esports', category: 'technology', clusters: ['strategy-play', 'pop-culture'] },
    { id: 'space-astronomy', name: 'Space & Astronomy Tech', category: 'technology', clusters: ['cosmos-sky', 'futurism-tech'] },
    { id: 'gadgets-hardware', name: 'Gadgets & Hardware', category: 'technology', clusters: ['hands-on-making', 'futurism-tech'] },
    { id: 'open-source-coding', name: 'Open Source & Coding', category: 'technology', clusters: ['hands-on-making', 'strategy-play'] },

    // 8. Personal Passions
    { id: 'volunteering-community', name: 'Volunteering & Community', category: 'passions', clusters: ['conscious-living', 'human-impact'] },
    { id: 'sustainability-climate', name: 'Sustainability & Climate', category: 'passions', clusters: ['conscious-living', 'futurism-tech'] },
    { id: 'entrepreneurship', name: 'Entrepreneurship', category: 'passions', clusters: ['hands-on-making', 'human-impact'] },
    { id: 'teaching-mentoring', name: 'Teaching & Mentoring', category: 'passions', clusters: ['human-impact', 'curiosity-nonfiction'] },
    { id: 'mental-health-mindfulness', name: 'Mental Health & Mindfulness', category: 'passions', clusters: ['calm-reflection', 'human-impact'] },
    { id: 'animal-welfare', name: 'Animal Welfare', category: 'passions', clusters: ['conscious-living', 'human-impact'] },

    // 9. Topics to Discuss
    { id: 'psychology-behavior', name: 'Psychology & Human Behavior', category: 'topics', clusters: ['curiosity-nonfiction', 'human-impact'] },
    { id: 'philosophy-ethics', name: 'Philosophy & Ethics', category: 'topics', clusters: ['curiosity-nonfiction', 'calm-reflection'] },
    { id: 'history-civilizations', name: 'History & Civilizations', category: 'topics', clusters: ['curiosity-nonfiction', 'culture-exploration'] },
    { id: 'books-storytelling', name: 'Books & Storytelling', category: 'topics', clusters: ['storytelling', 'calm-reflection'] },
    { id: 'future-of-society', name: 'Future of Society', category: 'topics', clusters: ['futurism-tech', 'human-impact'] },
    { id: 'pop-culture-trends', name: 'Pop Culture & Trends', category: 'topics', clusters: ['pop-culture', 'storytelling'] }
  ];

  const CLUSTERS = {
    'visual-creativity': {
      label: 'Visual Creativity',
      reason: 'Both center on framing light, composition, and telling stories visually.'
    },
    'design-aesthetics': {
      label: 'Design & Craft Aesthetics',
      reason: 'Both blend creative taste with hands-on visual craftsmanship.'
    },
    'exploration': {
      label: 'Exploration & Outdoors',
      reason: 'Both thrive on movement, fresh horizons, and stepping outside routine.'
    },
    'culture-exploration': {
      label: 'Culture & Local Discovery',
      reason: 'Both connect through traditions, local stories, and authentic places.'
    },
    'team-sports': {
      label: 'Sports & Competitive Play',
      reason: 'Both share the thrill of teamwork, rivalries, tactics, and live match energy.'
    },
    'active-movement': {
      label: 'Endurance & Active Lifestyle',
      reason: 'Both celebrate physical momentum, pacing, and personal milestones.'
    },
    'strategy-play': {
      label: 'Strategy & Tactical Thinking',
      reason: 'Both reward reading patterns, planning ahead, and playful competition.'
    },
    'culinary-craft': {
      label: 'Culinary Culture & Taste',
      reason: 'Both revolve around flavours, rituals, and bringing people together over food.'
    },
    'futurism-tech': {
      label: 'Futurism & Big Ideas',
      reason: 'Both explore how emerging technology and imagination reshape tomorrow.'
    },
    'cosmos-sky': {
      label: 'Cosmos & Night Sky',
      reason: 'Both look upward in wonder at stars, scale, and space exploration.'
    },
    'sound-rhythm': {
      label: 'Music & Soundscapes',
      reason: 'Both connect through mood, rhythm, lyrics, and unforgettable playlists.'
    },
    'storytelling': {
      label: 'Storytelling & Narrative',
      reason: 'Both love compelling characters, pacing, and memorable worlds.'
    },
    'calm-reflection': {
      label: 'Calm & Mindful Rituals',
      reason: 'Both create quiet, restorative space for focus and reflection.'
    },
    'curiosity-nonfiction': {
      label: 'Deep Curiosity & Ideas',
      reason: 'Both dig beneath the surface to understand how people and the world work.'
    },
    'conscious-living': {
      label: 'Conscious & Sustainable Living',
      reason: 'Both reflect care for communities, nature, and intentional choices.'
    },
    'hands-on-making': {
      label: 'Builder & Maker Mindset',
      reason: 'Both enjoy turning raw ideas or ingredients into something tangible.'
    },
    'human-impact': {
      label: 'People & Meaningful Impact',
      reason: 'Both focus on empathy, growth, and helping others thrive.'
    },
    'pop-culture': {
      label: 'Pop Culture & Shared Moments',
      reason: 'Both stay tuned into cultural waves, fandoms, and zeitgeist moments.'
    }
  };

  const KEYWORD_CLUSTER_HINTS = [
    { pattern: /photo|camera|film|video|cinema|art|draw|paint|sketch|design|ui|ux|anime/, clusters: ['visual-creativity', 'design-aesthetics'] },
    { pattern: /cricket|football|soccer|tennis|badminton|basketball|sport|hockey|f1|formula/, clusters: ['team-sports', 'strategy-play'] },
    { pattern: /hik|trek|travel|trip|camp|mountain|beach|backpack|explore|climb/, clusters: ['exploration', 'culture-exploration'] },
    { pattern: /cook|bak|coffee|tea|food|cuisine|ramen|pizza|dessert|chocolate|brew/, clusters: ['culinary-craft'] },
    { pattern: /ai|robot|tech|code|coding|program|space|astro|sci-?fi|cyber|future|vr/, clusters: ['futurism-tech', 'hands-on-making'] },
    { pattern: /music|guitar|piano|sing|jazz|rock|indie|pop|hip|rap|concert|song|podcast/, clusters: ['sound-rhythm'] },
    { pattern: /book|novel|read|write|poem|story|mystery|thriller|movie|series|show/, clusters: ['storytelling'] },
    { pattern: /chess|game|puzzle|esport|dnd|board/, clusters: ['strategy-play'] },
    { pattern: /yoga|meditat|mindful|journal|garden|run|cycl|swim|fitness/, clusters: ['calm-reflection', 'active-movement'] },
    { pattern: /psych|philos|history|ethic|science|societ|debate/, clusters: ['curiosity-nonfiction'] },
    { pattern: /volunteer|climate|sustain|vegan|animal|teach|mentor|startup/, clusters: ['conscious-living', 'human-impact'] }
  ];

  function normalizeId(text) {
    return String(text || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function getCategoryMeta(catId) {
    return CATEGORIES.find((c) => c.id === catId) || { id: catId, label: catId, short: catId };
  }

  function resolveClusters(interest) {
    const known = PREDEFINED_INTERESTS.find(
      (item) => item.id === interest.id || item.name.toLowerCase() === interest.name.toLowerCase()
    );
    if (known) return known.clusters.slice();

    const inferred = new Set();
    const lower = (interest.name || '').toLowerCase();
    KEYWORD_CLUSTER_HINTS.forEach((rule) => {
      if (rule.pattern.test(lower)) {
        rule.clusters.forEach((c) => inferred.add(c));
      }
    });

    if (inferred.size === 0) {
      const catDefaults = {
        hobbies: ['hands-on-making'],
        music: ['sound-rhythm'],
        movies: ['storytelling'],
        sports: ['team-sports'],
        travel: ['exploration'],
        food: ['culinary-craft'],
        technology: ['futurism-tech'],
        passions: ['human-impact'],
        topics: ['curiosity-nonfiction']
      };
      (catDefaults[interest.category] || ['curiosity-nonfiction']).forEach((c) => inferred.add(c));
    }
    return Array.from(inferred);
  }

  function analyzeProfiles(personA, personB) {
    const aName = (personA.name || '').trim() || 'Person A';
    const bName = (personB.name || '').trim() || 'Person B';

    const aList = (personA.interests || []).map((x) => ({
      ...x,
      norm: normalizeId(x.name),
      clusters: resolveClusters(x)
    }));
    const bList = (personB.interests || []).map((x) => ({
      ...x,
      norm: normalizeId(x.name),
      clusters: resolveClusters(x)
    }));
    const aExplore = (personA.explore || []).map((x) => ({
      ...x,
      norm: normalizeId(x.name),
      clusters: resolveClusters(x)
    }));
    const bExplore = (personB.explore || []).map((x) => ({
      ...x,
      norm: normalizeId(x.name),
      clusters: resolveClusters(x)
    }));

    // A. Exact Matches
    const exactMatches = [];
    const exactNorms = new Set();
    const bByNorm = new Map();
    bList.forEach((item) => bByNorm.set(item.norm, item));

    aList.forEach((aItem) => {
      if (bByNorm.has(aItem.norm) && !exactNorms.has(aItem.norm)) {
        exactNorms.add(aItem.norm);
        const catMeta = getCategoryMeta(aItem.category);
        exactMatches.push({
          id: aItem.id || aItem.norm,
          norm: aItem.norm,
          name: aItem.name,
          category: aItem.category,
          categoryLabel: catMeta.label,
          clusters: aItem.clusters,
          why: `Both ${aName} and ${bName} actively enjoy ${aItem.name} (${catMeta.short}), giving you an instant shared baseline.`
        });
      }
    });

    // B. Related Matches (distinct non-exact interests linked by conceptual cluster or same category)
    const aRemaining = aList.filter((item) => !exactNorms.has(item.norm));
    const bRemaining = bList.filter((item) => !exactNorms.has(item.norm));

    const relatedMatches = [];
    const seenPairs = new Set();
    const matchedFromA = new Map(); // norm -> best weight
    const matchedFromB = new Map(); // norm -> best weight

    aRemaining.forEach((aItem) => {
      bRemaining.forEach((bItem) => {
        if (aItem.norm === bItem.norm) return;
        const pairKey = [aItem.norm, bItem.norm].sort().join('::');
        if (seenPairs.has(pairKey)) return;

        const sharedClusters = aItem.clusters.filter((c) => bItem.clusters.includes(c));
        const sameCategory = aItem.category === bItem.category;

        if (sharedClusters.length > 0 || sameCategory) {
          seenPairs.add(pairKey);
          const primaryClusterId = sharedClusters[0] || null;
          const clusterInfo = primaryClusterId ? CLUSTERS[primaryClusterId] : null;
          const catMeta = getCategoryMeta(aItem.category);

          const connectionLabel = clusterInfo
            ? clusterInfo.label
            : `${catMeta.label}`;

          const whyText = clusterInfo
            ? `${aItem.name} and ${bItem.name} connect through ${clusterInfo.label}: ${clusterInfo.reason}`
            : `Both ${aItem.name} and ${bItem.name} sit in ${catMeta.label}, making it easy to swap favourites and compare perspectives.`;

          const strength = sharedClusters.length > 0 ? 0.6 : 0.45;
          relatedMatches.push({
            id: pairKey,
            aInterest: aItem,
            bInterest: bItem,
            clusterId: primaryClusterId,
            connectionLabel,
            strength,
            sameCategory,
            why: whyText
          });

          matchedFromA.set(aItem.norm, Math.max(matchedFromA.get(aItem.norm) || 0, strength));
          matchedFromB.set(bItem.norm, Math.max(matchedFromB.get(bItem.norm) || 0, strength));
        }
      });
    });

    // Sort strongest conceptual connections first
    relatedMatches.sort((x, y) => y.strength - x.strength);

    // C. Discovery Opportunities (one person enjoys what the other wants to explore)
    const discoveryOpportunities = [];
    const seenDiscovery = new Set();

    // A enjoys -> B wants to explore
    aList.forEach((aItem) => {
      const matchExplore = bExplore.find(
        (exp) => exp.norm === aItem.norm || exp.clusters.some((c) => aItem.clusters.includes(c))
      );
      if (matchExplore && !exactNorms.has(aItem.norm)) {
        const isDirect = matchExplore.norm === aItem.norm;
        const key = `AtoB::${aItem.norm}::${matchExplore.norm}`;
        if (!seenDiscovery.has(key)) {
          seenDiscovery.add(key);
          discoveryOpportunities.push({
            id: key,
            direction: 'a-to-b',
            mentorName: aName,
            explorerName: bName,
            interest: aItem,
            requestedInterest: matchExplore,
            isDirect,
            why: isDirect
              ? `${bName} wants to explore ${aItem.name}, and ${aName} already enjoys it—an effortless mentorship spark.`
              : `${bName} is curious about ${matchExplore.name}, which pairs naturally with ${aName}'s interest in ${aItem.name}.`
          });
        }
      }
    });

    // B enjoys -> A wants to explore
    bList.forEach((bItem) => {
      const matchExplore = aExplore.find(
        (exp) => exp.norm === bItem.norm || exp.clusters.some((c) => bItem.clusters.includes(c))
      );
      if (matchExplore && !exactNorms.has(bItem.norm)) {
        const isDirect = matchExplore.norm === bItem.norm;
        const key = `BtoA::${bItem.norm}::${matchExplore.norm}`;
        if (!seenDiscovery.has(key)) {
          seenDiscovery.add(key);
          discoveryOpportunities.push({
            id: key,
            direction: 'b-to-a',
            mentorName: bName,
            explorerName: aName,
            interest: bItem,
            requestedInterest: matchExplore,
            isDirect,
            why: isDirect
              ? `${aName} wants to explore ${bItem.name}, and ${bName} already enjoys it—great ground for recommendations.`
              : `${aName} is curious about ${matchExplore.name}, which connects well with ${bName}'s experience in ${bItem.name}.`
          });
        }
      }
    });

    // Mutual Discovery (what each can introduce to the other, combining explicit discovery + unique passions)
    const aUnique = aRemaining.filter((item) => !bByNorm.has(item.norm));
    const bByNormLookup = new Map(aList.map((i) => [i.norm, i]));
    const bUnique = bRemaining.filter((item) => !bByNormLookup.has(item.norm));

    const aToBExplicit = discoveryOpportunities.filter((d) => d.direction === 'a-to-b');
    const bToAExplicit = discoveryOpportunities.filter((d) => d.direction === 'b-to-a');

    const aCanIntroduce = aToBExplicit.length > 0
      ? aToBExplicit.map((d) => ({
          name: d.interest.name,
          categoryLabel: getCategoryMeta(d.interest.category).short,
          reason: d.why,
          explicit: true
        }))
      : aUnique.slice(0, 3).map((item) => ({
          name: item.name,
          categoryLabel: getCategoryMeta(item.category).short,
          reason: `${aName} can introduce ${bName} to ${item.name} with beginner-friendly favourites.`,
          explicit: false
        }));

    const bCanIntroduce = bToAExplicit.length > 0
      ? bToAExplicit.map((d) => ({
          name: d.interest.name,
          categoryLabel: getCategoryMeta(d.interest.category).short,
          reason: d.why,
          explicit: true
        }))
      : bUnique.slice(0, 3).map((item) => ({
          name: item.name,
          categoryLabel: getCategoryMeta(item.category).short,
          reason: `${bName} can introduce ${aName} to ${item.name} and share what makes it rewarding.`,
          explicit: false
        }));

    // D. Category-wise Overlap Breakdown
    const categoryBreakdown = CATEGORIES.map((cat) => {
      const aCat = aList.filter((i) => i.category === cat.id);
      const bCat = bList.filter((i) => i.category === cat.id);
      const exactCat = exactMatches.filter((m) => m.category === cat.id);
      const relatedCat = relatedMatches.filter(
        (r) => r.aInterest.category === cat.id || r.bInterest.category === cat.id
      );

      const catUnion = new Set([...aCat.map((i) => i.norm), ...bCat.map((i) => i.norm)]).size;
      let score = 0;
      if (catUnion > 0) {
        const raw = exactCat.length * 1.0 + Math.min(relatedCat.length, catUnion - exactCat.length) * 0.5;
        score = Math.min(100, Math.round((raw / catUnion) * 100));
      }

      return {
        id: cat.id,
        label: cat.label,
        short: cat.short,
        aCount: aCat.length,
        bCount: bCat.length,
        exactCount: exactCat.length,
        relatedCount: relatedCat.length,
        scorePercent: score
      };
    });

    // E. Overlap Percentage Formula (clearly defined, non-hardcoded)
    // Union of selected interests across both profiles
    const unionSet = new Set([...aList.map((i) => i.norm), ...bList.map((i) => i.norm)]);
    const unionCount = unionSet.size;

    const exactPoints = exactMatches.length * 1.0;

    // Pairwise-capped related credit: avoid exceeding remaining unmatched capacity
    const aRelatedSum = Array.from(matchedFromA.values()).reduce((s, v) => s + v, 0);
    const bRelatedSum = Array.from(matchedFromB.values()).reduce((s, v) => s + v, 0);
    const relatedPoints = Number(((aRelatedSum + bRelatedSum) / 2).toFixed(2));

    const directDiscoveryCount = discoveryOpportunities.filter((d) => d.isDirect).length;
    const indirectDiscoveryCount = discoveryOpportunities.filter((d) => !d.isDirect).length;
    const discoveryPoints = Number((directDiscoveryCount * 0.35 + indirectDiscoveryCount * 0.2).toFixed(2));

    let overlapPercent = 0;
    const denominator = unionCount + discoveryPoints;
    if (unionCount > 0 && denominator > 0) {
      const rawScore = ((exactPoints + relatedPoints + discoveryPoints) / denominator) * 100;
      overlapPercent = Math.max(0, Math.min(100, Math.round(rawScore)));
    }

    return {
      generatedAt: new Date().toISOString(),
      personA: { name: aName, count: aList.length, exploreCount: aExplore.length, interests: aList, explore: aExplore },
      personB: { name: bName, count: bList.length, exploreCount: bExplore.length, interests: bList, explore: bExplore },
      overlapPercent,
      formula: {
        unionCount,
        exactCount: exactMatches.length,
        exactPoints,
        relatedPairsCount: relatedMatches.length,
        relatedPoints,
        discoveryCount: discoveryOpportunities.length,
        discoveryPoints,
        denominator: Number(denominator.toFixed(2)),
        expression: `(${exactPoints} exact + ${relatedPoints} related + ${discoveryPoints} discovery) ÷ ${Number(denominator.toFixed(2))} unique pool`
      },
      exactMatches,
      relatedMatches,
      discoveryOpportunities,
      mutualDiscovery: {
        aCanIntroduce,
        bCanIntroduce
      },
      categoryBreakdown
    };
  }

  TAT.Matching = {
    CATEGORIES,
    PREDEFINED_INTERESTS,
    CLUSTERS,
    normalizeId,
    getCategoryMeta,
    resolveClusters,
    analyzeProfiles
  };
})(window);
