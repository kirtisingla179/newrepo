/**
 * Talk About This — Rule-Based Conversation Starter Generator
 * Generates 10 personalized, non-repeating questions across 5 categories
 * and 3 selectable modes (Light, Deep, Surprise) from actual match data.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});

  const QUESTION_CATEGORIES = [
    { id: 'icebreakers', label: 'Icebreakers' },
    { id: 'fun', label: 'Fun Questions' },
    { id: 'deep', label: 'Deep Conversations' },
    { id: 'hypothetical', label: 'Hypothetical Questions' },
    { id: 'experiences', label: 'Personal Experiences' }
  ];

  const MODES = {
    light: {
      id: 'light',
      label: 'Light Mode',
      tagline: 'Casual, playful, and effortless starters to break the ice.'
    },
    deep: {
      id: 'deep',
      label: 'Deep Mode',
      tagline: 'Thought-provoking questions about perspective, values, and curiosity.'
    },
    surprise: {
      id: 'surprise',
      label: 'Surprise Mode',
      tagline: 'Unexpected twists and creative mashups from your shared & subtle links.'
    }
  };

  // Curated topic-specific banks for standout predefined interests (keyed by interest norm)
  // Format: { [norm]: { [mode]: { [qCategory]: [strings...] } } }
  const SPECIFIC_TEMPLATES = {
    cricket: {
      light: {
        icebreakers: [
          'Are you more of a Test-match purist or a last-over T20 thriller fan when it comes to Cricket?',
          'Which Cricket stadium atmosphere is at the top of your bucket list?'
        ],
        fun: [
          'If you could rename any Cricket shot after your own signature move, what would you call it?',
          'What is the most dramatic Cricket celebration you secretly love?'
        ],
        hypothetical: [
          'If you could watch any Cricket match in history live from the front row, which one would you choose?',
          'If you had to assemble a 3-player dream Cricket squad across any era, who makes your cut?'
        ],
        experiences: [
          'What is the earliest Cricket memory you still bring up whenever a big match starts?',
          'Have you ever stayed up way too late—or skipped plans—just to catch the finish of a Cricket match?'
        ],
        deep: [
          'Why do you think Cricket creates such a lasting sense of shared ritual across generations?'
        ]
      },
      deep: {
        deep: [
          'What does Cricket teach about patience and handling pressure that carries over into everyday life?',
          'Do you think modern franchise Cricket makes the sport richer, or does it risk losing something traditional?'
        ],
        experiences: [
          'Was there a Cricket match that genuinely taught you how to deal with a tough comeback or setback?'
        ],
        hypothetical: [
          'If you could change one Cricket rule permanently to make the game fairer or bolder, what would it be?'
        ]
      },
      surprise: {
        fun: [
          'If your friendship with {B} had a Cricket commentary duo narrating your day, what would their catchphrase be?'
        ],
        hypothetical: [
          'Suppose a classic Cricket match had to be played in zero gravity—what rule breaks first?'
        ],
        icebreakers: [
          'Unpopular Cricket opinion: what player, rule, or format do you defend when everyone else disagrees?'
        ]
      }
    },
    photography: {
      light: {
        icebreakers: [
          'Do you gravitate more toward candid street moments or golden-hour landscapes in Photography?',
          'Phone camera in your pocket or dedicated lens—what gets you shooting more often?'
        ],
        fun: [
          'What is one everyday object you think looks surprisingly epic in a close-up photo?'
        ],
        hypothetical: [
          'If you were dropped in an unfamiliar city for 24 hours with only one lens for Photography, what would you shoot first?'
        ],
        experiences: [
          'What is the story behind one favourite photograph you took completely by accident?'
        ]
      },
      deep: {
        deep: [
          'Does taking photos help you stay more present in a moment, or sometimes pull you slightly behind the lens?',
          'What kind of emotion is hardest—and most rewarding—to capture honestly in Photography?'
        ],
        experiences: [
          'Is there a photograph of yours whose meaning changed for you years after you took it?'
        ]
      },
      surprise: {
        hypothetical: [
          'If you could capture a single candid photograph from any decade in history without changing events, where would you point the lens?'
        ],
        fun: [
          'If your Photography style were a weather forecast, would it be crisp morning fog, neon rain, or high noon?'
        ]
      }
    },
    'specialty-coffee': {
      light: {
        icebreakers: [
          'What is your non-negotiable Specialty Coffee order when you try a brand-new cafe?',
          'Pour-over precision, espresso punch, or cold brew—where does your loyalty lie?'
        ],
        fun: [
          'If you opened a tiny corner coffee shop together, what would its signature drink and playlist be?'
        ],
        experiences: [
          'Where was the best cup of coffee you have ever had, and who were you with?'
        ]
      },
      deep: {
        deep: [
          'Why do slow coffee rituals make conversations feel so much easier to open up in?'
        ]
      },
      surprise: {
        hypothetical: [
          'If you could invite any thinker, artist, or athlete—past or present—for a 45-minute Specialty Coffee chat, who gets the second mug?'
        ]
      }
    },
    'indie-alternative': {
      light: {
        icebreakers: [
          'What is one Indie & Alternative track you would hand someone as your musical introduction?',
          'Do you discover new Indie music mostly through late-night rabbit holes, friends, or live gigs?'
        ],
        fun: [
          'If your current week had an Indie & Alternative album title, what would it be called?'
        ],
        experiences: [
          'Which Indie song instantly transports you back to a specific trip, season, or late-night drive?'
        ]
      },
      deep: {
        deep: [
          'What makes an Indie song feel personal and timeless rather than over-polished?'
        ]
      },
      surprise: {
        hypothetical: [
          'If an Indie band scored the soundtrack to a stranger’s coffee-shop meet-cute, what instruments would lead the track?'
        ]
      }
    },
    'hiking-mountains': {
      light: {
        icebreakers: [
          'Sunrise summit push or slow forest trail with lots of photo stops—how do you hike?',
          'What is the one snack that always ends up in your backpack on Hiking & Mountains trips?'
        ],
        experiences: [
          'What trail humbled you the most—and made the view at the top feel completely earned?'
        ]
      },
      deep: {
        deep: [
          'What changes in your head after a few hours of walking uphill with zero phone signal?'
        ]
      },
      surprise: {
        hypothetical: [
          'If you could teleport onto any mountain ridge in the world for one quiet hour this afternoon, where are you landing?'
        ]
      }
    },
    'street-food': {
      light: {
        icebreakers: [
          'Sweet, crispy, or fiercely spicy—what Street Food stall do you walk straight toward?',
          'What is one local Street Food spot you always take out-of-town friends to?'
        ],
        fun: [
          'If you had to eat only one Street Food dish every Friday night for a year, what wins?'
        ],
        experiences: [
          'Tell me about a sketchy-looking Street Food cart that turned out to serve a 10/10 masterpiece.'
        ]
      },
      deep: {
        deep: [
          'What can a city’s Street Food culture tell you about its people faster than any guidebook?'
        ]
      },
      surprise: {
        hypothetical: [
          'You both get \$50 and 90 minutes at a bustling night market—what is your joint tasting strategy?'
        ]
      }
    },
    'ai-machine-learning': {
      light: {
        icebreakers: [
          'What is one delightfully small, everyday annoyance you wish AI & Machine Learning solved quietly?'
        ],
        fun: [
          'If an AI model had to guess your personality purely from your browser tabs, how accurate would it be?'
        ]
      },
      deep: {
        deep: [
          'As AI & Machine Learning automate more routine work, what human skill do you think becomes twice as valuable?'
        ],
        hypothetical: [
          'If you could ask a perfectly honest future AI one question about the next 20 years, what would you ask?'
        ]
      },
      surprise: {
        hypothetical: [
          'Imagine an AI trained purely on your shared hobbies—what weirdly specific project would it invent for you both?'
        ]
      }
    }
  };

  // Parameterized Exact Match Templates by Mode & Category
  // {interest}, {category}, {A}, {B}
  const EXACT_TEMPLATES = {
    light: {
      icebreakers: [
        'Since you both enjoy {interest}, how did you first get hooked on it?',
        'What is your go-to recommendation for someone just getting into {interest}?',
        'When it comes to {interest}, what is a tiny detail you notice that most people miss?'
      ],
      fun: [
        'If {interest} had an unofficial starter pack, what three things would definitely be inside?',
        'What is your most defendable "hot take" about {interest}?',
        'If you two teamed up for a weekend challenge centered on {interest}, what role would each of you claim?'
      ],
      deep: [
        'What keeps you coming back to {interest} even during busy weeks?',
        'How has your taste in {interest} evolved compared to five years ago?'
      ],
      hypothetical: [
        'If you had an all-expenses-paid Saturday dedicated entirely to {interest}, how would you spend it?',
        'If you could master one tricky part of {interest} overnight, what would you pick?'
      ],
      experiences: [
        'What is one standout moment you’ve had through {interest} that still makes you smile?',
        'Did someone specific introduce you to {interest}, or did you stumble into it on your own?'
      ]
    },
    deep: {
      icebreakers: [
        'What was the turning point when {interest} shifted from casual curiosity to a genuine part of your life?',
        'What is something subtle about {interest} that feels unexpectedly meaningful to you?'
      ],
      fun: [
        'What myth or stereotype about people who love {interest} makes you laugh the most?',
        'If {interest} were taught in schools as a life skill, what would lesson one be called?'
      ],
      deep: [
        'What has {interest} taught you about yourself—or about how other people think?',
        'In a fast, distracted world, why does spending real time on {interest} still matter to you?',
        'Do you enjoy {interest} more as a solo flow state or as something shared with others?'
      ],
      hypothetical: [
        'If {interest} disappeared for a year, what would you miss most about how it shapes your routine?',
        'Suppose you could leave one piece of wisdom about {interest} in a time capsule—what would you write?'
      ],
      experiences: [
        'Can you recall a time {interest} helped you through a stressful or uncertain chapter?',
        'What is the hardest lesson or surprise {interest} ever handed you?'
      ]
    },
    surprise: {
      icebreakers: [
        'Plot twist on {interest}: what is a strange or unusual crossover with {interest} you would actually try?',
        'If you had to pitch {interest} to an alien in 15 seconds, what is your opening hook?'
      ],
      fun: [
        'What is the most chaotic or funny thing that has ever happened around {interest}?',
        'If {interest} were turned into a reality competition show, what would the final round look like?'
      ],
      deep: [
        'What unlikely personal value do you think hides inside your shared love for {interest}?',
        'If a stranger watched you enjoy {interest} for ten minutes, what would they accurately guess about you?'
      ],
      hypothetical: [
        'If you woke up tomorrow as the global ambassador for {interest}, what is your very first eccentric initiative?',
        'Imagine {interest} had a secret hidden level nobody knows about—what would you hope to find there?'
      ],
      experiences: [
        'What is the most unexpected place or company you ever found yourself enjoying {interest} in?',
        'Have you ever changed your mind completely about something inside {interest}?'
      ]
    }
  };

  // Related Match Templates (bridging A's interest + B's interest via connectionLabel)
  const RELATED_TEMPLATES = {
    light: {
      icebreakers: [
        '{A} enjoys {aInt} while {B} is into {bInt}—both rooted in {cluster}. What draws each of you to your side of that world?',
        'Between {aInt} and {bInt}, what is one surprisingly similar feeling both give you?'
      ],
      fun: [
        'If you mashed up {aInt} and {bInt} into a single weekend hangout, what would that afternoon look like?',
        'Pitch battle: {A} gets 30 seconds to sell {bInt}-lover {B} on {aInt}, then swap!'
      ],
      deep: [
        'Both {aInt} and {bInt} tap into {cluster}. What kind of creative or mental energy does that recharge for you?'
      ],
      hypothetical: [
        'If you planned a shared mini-project combining {aInt} and {bInt}, what would you build or experience first?'
      ],
      experiences: [
        'Have you ever dabbled in the other person’s pick ({bInt} or {aInt}) and been surprised by how much you liked it?'
      ]
    },
    deep: {
      icebreakers: [
        'Even though {aInt} and {bInt} look different on the surface, both share {cluster}. Where do you think your mindsets overlap?'
      ],
      fun: [
        'What skill from {aInt} would secretly make someone weirdly good at {bInt}?'
      ],
      deep: [
        'Comparing {aInt} and {bInt}: do you think both attract people who crave {cluster}, just through different outlets?',
        'What does choosing {aInt} vs {bInt} say about how each of you likes to unwind or focus?'
      ],
      hypothetical: [
        'If you traded worlds for a month—{A} diving into {bInt} and {B} into {aInt}—what would challenge each of you most?'
      ],
      experiences: [
        'What is one breakthrough moment in {aInt} or {bInt} that shifted how you notice things in daily life?'
      ]
    },
    surprise: {
      icebreakers: [
        'Unexpected link: {aInt} + {bInt} both orbit {cluster}. Which one sounds bolder to try together first?'
      ],
      fun: [
        'Invent a fictional festival that celebrates both {aInt} and {bInt}—what is its headlining event?'
      ],
      deep: [
        'If {aInt} and {bInt} are two answers to the same human itch ({cluster}), what is that itch for you?'
      ],
      hypothetical: [
        'Suppose a museum opened an exhibit pairing {aInt} right beside {bInt}—what would the plaque on the wall say?'
      ],
      experiences: [
        'When was the last time an interest outside your usual lane—like {bInt} or {aInt}—caught you completely off guard?'
      ]
    }
  };

  // Discovery Templates (Mentor enjoys X, Explorer wants to explore X)
  const DISCOVERY_TEMPLATES = {
    light: {
      icebreakers: [
        '{explorer} wants to explore {interest}, and {mentor} already loves it! {mentor}, what is the very best first step for a beginner?',
        '{explorer}, what first sparked your curiosity about {interest}?'
      ],
      fun: [
        '{mentor}, if you had to design a zero-intimidation "Day One" starter kit for {explorer} to try {interest}, what goes in it?'
      ],
      hypothetical: [
        'If {mentor} guided {explorer} through a 2-hour crash course in {interest} this weekend, what would you do first?'
      ],
      experiences: [
        '{mentor}, what beginner mistake in {interest} do you wish someone had warned you about early on?'
      ],
      deep: [
        'What makes learning a new interest like {interest} from a real person better than watching ten tutorials?'
      ]
    },
    deep: {
      deep: [
        '{explorer}, what kind of feeling or perspective are you hoping {interest} will unlock for you?',
        '{mentor}, what is one subtle joy of {interest} that only reveals itself once you stick with it?'
      ],
      experiences: [
        '{mentor}, what initially intimidated you about {interest} before you fell in love with it?'
      ]
    },
    surprise: {
      fun: [
        'Challenge: {mentor} has to describe {interest} to {explorer} using only three vivid images or metaphors!'
      ],
      hypothetical: [
        'Six months from now, {explorer} tries {interest} and gets hooked—what unexpected twist got them?'
      ]
    }
  };

  // Fallback bridge templates if two users have minimal/zero overlap (mode-aware)
  const CONTRAST_TEMPLATES = {
    light: {
      icebreakers: [
        '{A} loves {aInt} while {B} gravitates toward {bInt}—what is the funniest or weirdest thing both worlds might have in common?',
        '{A}, give {B} a 20-second pitch for why {aInt} is worth trying once; then {B}, do the same for {bInt}!'
      ],
      fun: [
        'If {A} brought {aInt} and {B} brought {bInt} to a weekend hangout, what would that mashup look like?',
        'Swap stereotypes: what do people always get wrong about fans of {aInt} versus fans of {bInt}?'
      ],
      deep: [
        'What draws {A} to {aInt} versus {B} to {bInt}—do opposite interests reveal complementary energy?',
        'When you unwind with {aInt} or {bInt}, are you chasing calm, excitement, or curiosity?'
      ],
      hypothetical: [
        'If you both spent Sunday morning trying the other’s favourite ({aInt} and {bInt}), what would surprise you most?',
        'If {aInt} and {bInt} were combined into a brand-new club on campus, what would you name it?'
      ],
      experiences: [
        'What is one moment from {aInt} or {bInt} that feels almost impossible to explain to someone new to it?',
        'What was the moment you realized {aInt} (for {A}) or {bInt} (for {B}) was genuinely your thing?'
      ]
    },
    deep: {
      icebreakers: [
        'Looking at {A}’s pick ({aInt}) and {B}’s pick ({bInt}), what core curiosity or mood do you think drives each choice?',
        'Even with different hobbies like {aInt} and {bInt}, what personal ritual around them matters most to you?'
      ],
      fun: [
        'What unexpected life lesson from {aInt} could {A} teach {B} that might actually apply to {bInt}?',
        'If {aInt} and {bInt} were two philosophies for spending a free evening, what does each protect?'
      ],
      deep: [
        'Why do you think people gravitate toward contrasting outlets like {aInt} and {bInt} to feel like themselves?',
        'Has spending time on {aInt} or {bInt} changed how you listen to or connect with people different from you?'
      ],
      hypothetical: [
        'If you traded routines for a whole month—{A} immersing in {bInt} and {B} in {aInt}—what mindset shift might happen?',
        'Suppose a documentary followed both {A} doing {aInt} and {B} doing {bInt}—what common theme would the narrator notice?'
      ],
      experiences: [
        'Tell each other about a time {aInt} or {bInt} challenged your patience and taught you something lasting.',
        'Who first opened the door to {aInt} or {bInt} for you, and how has your relationship with it evolved?'
      ]
    },
    surprise: {
      icebreakers: [
        'Wild pairing: {aInt} meets {bInt}. Which one is secretly harder for a total beginner?',
        'If {A} had to explain {aInt} using only metaphors from {bInt}, how would that go?'
      ],
      fun: [
        'If {aInt} and {bInt} were turned into a bizarre two-round game show, what would the tiebreaker round be?',
        'Invent a coffee-table book celebrating both {aInt} and {bInt}—what is on the cover?'
      ],
      deep: [
        'What surprising personality trait do you think {aInt} and {bInt} quietly have in common?',
        'If an outsider saw {A} doing {aInt} and {B} doing {bInt}, what shared trait might they spot?'
      ],
      hypothetical: [
        'You win a grant to host a pop-up event blending {aInt} and {bInt}—what happens in the first hour?',
        'Imagine a parallel universe where {aInt} requires mastering {bInt} first—how would the world change?'
      ],
      experiences: [
        'Have you ever been completely charmed by someone’s passion—like {bInt} or {aInt}—even though you knew nothing about it?',
        'What is the strangest rabbit hole {aInt} or {bInt} has ever sent you down?'
      ]
    }
  };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function fillTemplate(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? vars[key] : ''));
  }

  function buildCandidatePool(matchResult, mode) {
    const aName = matchResult.personA.name || 'Person A';
    const bName = matchResult.personB.name || 'Person B';
    const candidates = [];

    const addCandidate = (qCategory, text, sourceType, sourceLabel, whyGenerated, topicName) => {
      const id = `q_${mode}_${qCategory}_${hashString(text)}`;
      candidates.push({
        id,
        mode,
        category: qCategory,
        categoryLabel: QUESTION_CATEGORIES.find((c) => c.id === qCategory)?.label || qCategory,
        text,
        sourceType, // 'exact' | 'related' | 'discovery' | 'bridge'
        sourceLabel,
        whyGenerated,
        topicName
      });
    };

    // 1. Exact matches (curated + general)
    (matchResult.exactMatches || []).forEach((em) => {
      const specific = SPECIFIC_TEMPLATES[em.norm]?.[mode];
      if (specific) {
        Object.entries(specific).forEach(([qCat, list]) => {
          list.forEach((tpl) => {
            addCandidate(
              qCat,
              fillTemplate(tpl, { interest: em.name, A: aName, B: bName }),
              'exact',
              `Exact Match: ${em.name}`,
              `Generated because both ${aName} and ${bName} selected "${em.name}" (${em.categoryLabel}).`,
              em.name
            );
          });
        });
      }

      const genericMode = EXACT_TEMPLATES[mode] || EXACT_TEMPLATES.light;
      Object.entries(genericMode).forEach(([qCat, list]) => {
        list.forEach((tpl) => {
          addCandidate(
            qCat,
            fillTemplate(tpl, {
              interest: em.name,
              category: em.categoryLabel,
              A: aName,
              B: bName
            }),
            'exact',
            `Exact Match: ${em.name}`,
            `Generated because both ${aName} and ${bName} selected "${em.name}" (${em.categoryLabel}).`,
            em.name
          );
        });
      });
    });

    // 2. Related matches
    (matchResult.relatedMatches || []).forEach((rm) => {
      const relBank = RELATED_TEMPLATES[mode] || RELATED_TEMPLATES.light;
      Object.entries(relBank).forEach(([qCat, list]) => {
        list.forEach((tpl) => {
          addCandidate(
            qCat,
            fillTemplate(tpl, {
              A: aName,
              B: bName,
              aInt: rm.aInterest.name,
              bInt: rm.bInterest.name,
              cluster: rm.connectionLabel
            }),
            'related',
            `Related: ${rm.aInterest.name} ↔ ${rm.bInterest.name}`,
            `Generated from your Related Match in ${rm.connectionLabel}: ${rm.why}`,
            `${rm.aInterest.name} & ${rm.bInterest.name}`
          );
        });
      });
    });

    // 3. Discovery opportunities
    (matchResult.discoveryOpportunities || []).forEach((disc) => {
      const discBank = DISCOVERY_TEMPLATES[mode] || DISCOVERY_TEMPLATES.light;
      Object.entries(discBank).forEach(([qCat, list]) => {
        list.forEach((tpl) => {
          addCandidate(
            qCat,
            fillTemplate(tpl, {
              mentor: disc.mentorName,
              explorer: disc.explorerName,
              interest: disc.interest.name
            }),
            'discovery',
            `Discovery: ${disc.interest.name}`,
            `Generated from Discovery Opportunity: ${disc.why}`,
            disc.interest.name
          );
        });
      });
    });

    // 4. Complementary contrast bridges (ensures even 0-overlap pairs get 10 distinct mode-aware questions!)
    const aInts = matchResult.personA.interests || [];
    const bInts = matchResult.personB.interests || [];
    const contrastBank = CONTRAST_TEMPLATES[mode] || CONTRAST_TEMPLATES.light;
    if (aInts.length > 0 && bInts.length > 0) {
      let pairCount = 0;
      for (let i = 0; i < aInts.length && pairCount < 8; i += 1) {
        for (let j = 0; j < bInts.length && pairCount < 8; j += 1) {
          const aInt = aInts[i];
          const bInt = bInts[(i + j) % bInts.length];
          if (aInt.norm === bInt.norm) continue;
          pairCount += 1;
          Object.entries(contrastBank).forEach(([qCat, list]) => {
            list.forEach((tpl) => {
              addCandidate(
                qCat,
                fillTemplate(tpl, {
                  A: aName,
                  B: bName,
                  aInt: aInt.name,
                  bInt: bInt.name
                }),
                'bridge',
                `Cross-Interest Bridge: ${aInt.name} × ${bInt.name}`,
                `Generated to bridge ${aName}'s interest in "${aInt.name}" with ${bName}'s interest in "${bInt.name}".`,
                `${aInt.name} × ${bInt.name}`
              );
            });
          });
        }
      }
    }

    return candidates;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Generates a balanced 10-question deck (2 per each of the 5 categories)
   * prioritizing unseen questions and diverse interests/match types.
   */
  function generateDeck(matchResult, mode, seenIdsSet) {
    const seen = seenIdsSet instanceof Set ? seenIdsSet : new Set(seenIdsSet || []);
    const allCandidates = buildCandidatePool(matchResult, mode);
    const deck = [];
    const usedIdsInDeck = new Set();
    let poolReset = false;

    const pickForCategory = (catId, count) => {
      const catPool = allCandidates.filter((c) => c.category === catId);
      // Prioritize exact/related/discovery over pure contrast bridges
      const prioritySort = (list) => {
        const rank = { exact: 0, related: 1, discovery: 2, bridge: 3 };
        return shuffleArray(list).sort((a, b) => rank[a.sourceType] - rank[b.sourceType]);
      };

      const unseenCat = prioritySort(catPool.filter((c) => !seen.has(c.id) && !usedIdsInDeck.has(c.id)));
      const picked = [];

      // Try to vary topics inside the category
      const usedTopics = new Set();
      for (const item of unseenCat) {
        if (picked.length >= count) break;
        if (!usedTopics.has(item.topicName)) {
          picked.push(item);
          usedTopics.add(item.topicName);
          usedIdsInDeck.add(item.id);
        }
      }
      for (const item of unseenCat) {
        if (picked.length >= count) break;
        if (!usedIdsInDeck.has(item.id)) {
          picked.push(item);
          usedIdsInDeck.add(item.id);
        }
      }

      // If not enough unseen in this category, allow previously seen (not in current deck)
      if (picked.length < count) {
        poolReset = true;
        const fallbackCat = prioritySort(catPool.filter((c) => !usedIdsInDeck.has(c.id)));
        for (const item of fallbackCat) {
          if (picked.length >= count) break;
          picked.push(item);
          usedIdsInDeck.add(item.id);
        }
      }

      // If still short (e.g. discovery-only mode template), borrow from same mode across categories
      if (picked.length < count) {
        const crossCat = prioritySort(allCandidates.filter((c) => !usedIdsInDeck.has(c.id)));
        for (const item of crossCat) {
          if (picked.length >= count) break;
          picked.push({
            ...item,
            category: catId,
            categoryLabel: QUESTION_CATEGORIES.find((c) => c.id === catId)?.label || catId
          });
          usedIdsInDeck.add(item.id);
        }
      }

      return picked;
    };

    QUESTION_CATEGORIES.forEach((cat) => {
      const items = pickForCategory(cat.id, 2);
      items.forEach((item) => deck.push(item));
    });

    return {
      mode,
      generatedAt: new Date().toISOString(),
      questions: deck,
      poolReset
    };
  }

  /**
   * Generates a single replacement question for a skipped card in the same category.
   */
  function generateReplacement(matchResult, mode, categoryId, excludeIds) {
    const exclude = new Set(excludeIds || []);
    const allCandidates = buildCandidatePool(matchResult, mode);
    const catPool = shuffleArray(allCandidates.filter((c) => c.category === categoryId && !exclude.has(c.id)));

    if (catPool.length > 0) return catPool[0];

    const anyPool = shuffleArray(allCandidates.filter((c) => !exclude.has(c.id)));
    if (anyPool.length > 0) {
      return {
        ...anyPool[0],
        category: categoryId,
        categoryLabel: QUESTION_CATEGORIES.find((c) => c.id === categoryId)?.label || categoryId
      };
    }

    const fallbackAny = shuffleArray(allCandidates);
    return fallbackAny[0] || null;
  }

  /**
   * Advanced Feature 5: Surprise Me!
   * Picks an overlooked/subtle connection (tail-end related match, indirect discovery, or surprise exact).
   */
  function generateSurpriseQuestion(matchResult, excludeIds) {
    const exclude = new Set(excludeIds || []);
    const candidates = buildCandidatePool(matchResult, 'surprise');

    // Prefer overlooked connections: related matches near the bottom, or discovery, or exact tail
    const related = matchResult.relatedMatches || [];
    const discovery = matchResult.discoveryOpportunities || [];
    const exact = matchResult.exactMatches || [];

    let targetTopic = null;
    let surpriseNote = '';

    if (related.length > 0) {
      const overlookedRel = related[related.length - 1];
      targetTopic = `${overlookedRel.aInterest.name} & ${overlookedRel.bInterest.name}`;
      surpriseNote = `Spotted an overlooked connection between ${overlookedRel.aInterest.name} and ${overlookedRel.bInterest.name} (${overlookedRel.connectionLabel}).`;
    } else if (discovery.length > 0) {
      const pick = discovery[discovery.length - 1];
      targetTopic = pick.interest.name;
      surpriseNote = `Highlighted an untapped curiosity around ${pick.interest.name}.`;
    } else if (exact.length > 0) {
      const pick = exact[exact.length - 1];
      targetTopic = pick.name;
      surpriseNote = `Took a wild twist on your shared interest in ${pick.name}.`;
    }

    const targeted = shuffleArray(
      candidates.filter((c) => c.topicName === targetTopic && !exclude.has(c.id))
    );
    const pool = targeted.length > 0
      ? targeted
      : shuffleArray(candidates.filter((c) => !exclude.has(c.id)));

    const chosen = pool[0] || candidates[0];
    if (!chosen) return null;

    return {
      ...chosen,
      surpriseNote: surpriseNote || chosen.whyGenerated
    };
  }

  TAT.Questions = {
    QUESTION_CATEGORIES,
    MODES,
    generateDeck,
    generateReplacement,
    generateSurpriseQuestion
  };
})(window);
