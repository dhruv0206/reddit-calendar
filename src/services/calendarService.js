// Content Calendar Generation Algorithm
// Handles post scheduling, comment threading, and quality evaluation

import { getGemini } from './geminiService';

// Configuration constants
export const CONFIG = {
  minHoursBetweenPosts: 12,
  minMinutesBetweenComments: 5,
  maxMinutesBetweenComments: 120,
  maxCommentsPerPost: 4,
  minCommentsPerPost: 2,
  maxPostsPerSubredditPerWeek: 2,
  threadDepthProbability: 0.6,
  productMentionRate: { min: 0.25, max: 0.5 },
  postingHours: { min: 8, max: 22 },
};

// Utility functions
export const utils = {
  shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
  },

  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  formatTimestamp(date) {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  },

  generateTimestamp(baseDate, dayOffset, minHour = 8, maxHour = 22) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + dayOffset);
    date.setHours(utils.randomInt(minHour, maxHour));
    date.setMinutes(utils.randomInt(0, 59));
    date.setSeconds(0);
    return date;
  },
};

// Fallback templates when AI is not available
const fallbackTemplates = {
  postTitles: [
    (kw) => `Best ${kw}?`,
    (kw) => `What's your go-to ${kw}?`,
    (kw) => `Looking for ${kw} recommendations`,
    (kw) => `${kw} - what do you use?`,
    (kw) => `Need help choosing a ${kw}`,
    (kw) => `Anyone have experience with ${kw}?`,
  ],

  postBodies: [
    (kw) => `Just like it says in the title, looking for the best ${kw}. What do you all recommend?`,
    (kw) => `I've been researching ${kw} options and would love to hear what's worked for others.`,
    (kw) => `Trying to find a good ${kw} solution. Budget isn't a huge concern, just want something that works well.`,
    (kw) => `Been struggling with this for a while. Any suggestions for a solid ${kw}?`,
  ],

  commentsWithProduct: (product) => [
    `I've tried a bunch of tools. ${product} is the only one that doesn't make me want to throw my laptop.`,
    `+1 for ${product}. Been using it for a few weeks and it's solid.`,
    `${product} has worked well for me. The AI actually understands what I want.`,
    `Honestly, ${product} saved me so much time. Worth checking out.`,
    `I switched to ${product} recently and it's been great. Way better than what I was using before.`,
  ],

  commentsGeneric: [
    "Following this - also interested in recommendations.",
    "Have you tried any of the AI tools? They've gotten pretty good lately.",
    "I use a combination of a few different tools depending on the project.",
    "Canva is good if you already know the vibe you want. Otherwise it's template hell.",
    "Same boat here. Let me know what you end up trying.",
    "+1 would love to hear what people are using",
    "Thanks for the suggestions everyone!",
    "Sweet, I'll check these out!",
    "Yea I've been looking for something like this too",
  ],
};

// Generate content using AI or fallback
async function generatePostContent(context, useAI = true) {
  const { company, persona, keywords, subreddit } = context;

  if (useAI) {
    try {
      const gemini = getGemini();
      const result = await gemini.generatePost(context);
      if (result && result.title && result.body) {
        return result;
      }
      console.warn('AI returned incomplete post, using fallback');
    } catch (error) {
      console.warn('AI generation failed, using fallback:', error.message);
    }
  }

  // Fallback generation
  const keywordText = keywords[0]?.keyword?.split(' ').slice(-2).join(' ') || 'tool';
  const titleTemplate = utils.randomChoice(fallbackTemplates.postTitles);
  const bodyTemplate = utils.randomChoice(fallbackTemplates.postBodies);

  return {
    title: titleTemplate(keywordText),
    body: bodyTemplate(keywordText),
  };
}

async function generateCommentContent(context, useAI = true) {
  const { company, persona, post, parentComment, shouldMentionProduct } = context;

  if (useAI) {
    try {
      const gemini = getGemini();
      const result = await gemini.generateComment(context);
      if (result && result.trim()) {
        return result;
      }
      console.warn('AI returned empty comment, using fallback');
    } catch (error) {
      console.warn('AI comment generation failed, using fallback:', error.message);
    }
  }

  // Fallback generation - always return something
  const fallback = shouldMentionProduct
    ? utils.randomChoice(fallbackTemplates.commentsWithProduct(company.name))
    : utils.randomChoice(fallbackTemplates.commentsGeneric);
  
  return fallback || "Following this thread - interested to see what others recommend.";
}

// Main calendar generation function
export async function generateWeekCalendar(options) {
  const {
    company,
    personas,
    keywords,
    weekNumber = 1,
    startDate = null,
    useAI = true,
    onProgress = () => {},
  } = options;

  const posts = [];
  const comments = [];

  // Calculate start date for this week
  const baseDate = startDate ? new Date(startDate) : new Date();
  baseDate.setDate(baseDate.getDate() + (weekNumber - 1) * 7);

  const numPosts = company.postsPerWeek || 3;
  const subreddits = company.subreddits || ['r/PowerPoint'];

  // Track usage to avoid patterns
  const usedKeywordCombos = new Set();
  const subredditPostCounts = {};
  const personaPostCounts = {};

  // Distribute posts across the week
  const daysForPosts = utils.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, numPosts);
  daysForPosts.sort((a, b) => a - b);

  onProgress({ phase: 'posts', current: 0, total: numPosts });

  for (let i = 0; i < numPosts; i++) {
    // Select subreddit (avoid overposting)
    let subreddit;
    const availableSubreddits = subreddits.filter(
      (s) => (subredditPostCounts[s] || 0) < CONFIG.maxPostsPerSubredditPerWeek
    );

    if (availableSubreddits.length > 0) {
      subreddit = utils.randomChoice(availableSubreddits);
    } else {
      subreddit = utils.randomChoice(subreddits);
    }
    subredditPostCounts[subreddit] = (subredditPostCounts[subreddit] || 0) + 1;

    // Select posting persona (rotate to avoid patterns)
    const sortedPersonas = [...personas].sort(
      (a, b) => (personaPostCounts[a.username] || 0) - (personaPostCounts[b.username] || 0)
    );
    const postAuthor = sortedPersonas[0];
    personaPostCounts[postAuthor.username] = (personaPostCounts[postAuthor.username] || 0) + 1;

    // Select keywords for this post (2-4 related keywords)
    const numKeywords = utils.randomInt(2, Math.min(4, keywords.length));
    let selectedKeywords;
    let attempts = 0;

    do {
      selectedKeywords = utils.shuffle(keywords).slice(0, numKeywords);
      attempts++;
    } while (
      usedKeywordCombos.has(selectedKeywords.map((k) => k.id).sort().join(',')) &&
      attempts < 10
    );

    usedKeywordCombos.add(selectedKeywords.map((k) => k.id).sort().join(','));

    // Generate post content
    const postTimestamp = utils.generateTimestamp(baseDate, daysForPosts[i]);
    
    const postContent = await generatePostContent(
      {
        company,
        persona: postAuthor,
        keywords: selectedKeywords,
        subreddit,
      },
      useAI
    );

    const post = {
      post_id: `P${(weekNumber - 1) * numPosts + i + 1}`,
      subreddit: subreddit.startsWith('r/') ? subreddit : `r/${subreddit}`,
      title: postContent.title,
      body: postContent.body,
      author_username: postAuthor.username,
      timestamp: utils.formatTimestamp(postTimestamp),
      keyword_ids: selectedKeywords.map((k) => k.id).join(', '),
      _rawTimestamp: postTimestamp,
    };

    posts.push(post);
    onProgress({ phase: 'posts', current: i + 1, total: numPosts, post });

    // Generate comment thread for this post
    const postComments = await generateCommentThread({
      post,
      personas,
      company,
      postIndex: (weekNumber - 1) * numPosts + i + 1,
      useAI,
    });

    comments.push(...postComments);
    onProgress({ phase: 'comments', current: i + 1, total: numPosts });
  }

  // Clean up internal fields
  posts.forEach((p) => delete p._rawTimestamp);

  return { posts, comments, weekNumber };
}

// Generate comment thread for a post
async function generateCommentThread(options) {
  const { post, personas, company, postIndex, useAI } = options;

  const comments = [];
  const numComments = utils.randomInt(CONFIG.minCommentsPerPost, CONFIG.maxCommentsPerPost);

  const postAuthor = personas.find((p) => p.username === post.author_username);
  const availablePersonas = personas.filter((p) => p.username !== post.author_username);

  if (availablePersonas.length === 0) {
    console.warn('No available personas for comments');
    return comments;
  }

  // Determine which comments should mention product
  const productMentionIndices = new Set();
  const numProductMentions = utils.randomInt(1, Math.min(2, numComments));
  while (productMentionIndices.size < numProductMentions) {
    productMentionIndices.add(utils.randomInt(0, numComments - 1));
  }

  let currentParentId = null;
  const usedPersonasRecently = [];
  let lastCommentTime = new Date(post.timestamp.replace(' ', 'T'));

  for (let i = 0; i < numComments; i++) {
    const shouldMentionProduct = productMentionIndices.has(i);
    const continueThread = currentParentId && Math.random() < CONFIG.threadDepthProbability;

    const parentCommentId = continueThread ? currentParentId : null;
    const parentComment = parentCommentId
      ? comments.find((c) => c.comment_id === parentCommentId)
      : null;

    // Select persona (avoid recent ones and post author)
    let persona;
    const recentlyUsed = usedPersonasRecently.slice(-2);
    const filteredPersonas = availablePersonas.filter(
      (p) => !recentlyUsed.includes(p.username)
    );

    if (filteredPersonas.length > 0) {
      persona = utils.randomChoice(filteredPersonas);
    } else {
      persona = utils.randomChoice(availablePersonas);
    }

    usedPersonasRecently.push(persona.username);

    // Sometimes the post author can reply to thank people
    if (parentComment && Math.random() > 0.7 && i === numComments - 1) {
      persona = postAuthor;
    }

    // Generate timestamp
    const minutesLater = utils.randomInt(
      continueThread ? CONFIG.minMinutesBetweenComments : 15,
      continueThread ? 30 : CONFIG.maxMinutesBetweenComments
    );
    const commentTime = new Date(lastCommentTime.getTime() + minutesLater * 60000);
    lastCommentTime = commentTime;

    // Generate comment content
    const commentText = await generateCommentContent(
      {
        company,
        persona,
        post,
        parentComment,
        shouldMentionProduct,
        threadContext: comments.map((c) => `${c.username}: ${c.comment_text}`).join('\n'),
      },
      useAI
    );

    const comment = {
      comment_id: `C${postIndex * 10 + i + 1}`,
      post_id: post.post_id,
      parent_comment_id: parentCommentId,
      comment_text: commentText,
      username: persona.username,
      timestamp: utils.formatTimestamp(commentTime),
    };

    comments.push(comment);
    currentParentId = comment.comment_id;
  }

  return comments;
}

// Quality evaluation
export function evaluateQuality(calendar, company, personas) {
  let score = 100;
  const issues = [];

  const { posts, comments } = calendar;

  // Check for overposting in single subreddit
  const subredditCounts = {};
  posts.forEach((p) => {
    subredditCounts[p.subreddit] = (subredditCounts[p.subreddit] || 0) + 1;
  });

  Object.entries(subredditCounts).forEach(([sub, count]) => {
    if (count > CONFIG.maxPostsPerSubredditPerWeek) {
      score -= 10;
      issues.push(`Too many posts in ${sub} (${count})`);
    }
  });

  // Check for persona diversity in posts
  const postAuthors = new Set(posts.map((p) => p.author_username));
  if (postAuthors.size === 1 && posts.length > 1) {
    score -= 15;
    issues.push('All posts from same persona');
  }

  // Check comment thread naturalness
  posts.forEach((post) => {
    const postComments = comments.filter((c) => c.post_id === post.post_id);

    // Post author shouldn't have too many comments on their own post
    const authorComments = postComments.filter((c) => c.username === post.author_username);
    if (authorComments.length > 2) {
      score -= 10;
      issues.push(`Post author comments too much on ${post.post_id}`);
    }

    // Check for back-to-back comments from same person
    for (let i = 1; i < postComments.length; i++) {
      if (postComments[i].username === postComments[i - 1].username) {
        score -= 5;
        issues.push(`Back-to-back comments from ${postComments[i].username}`);
      }
    }
  });

  // Check product mention frequency
  const productMentions = comments.filter((c) =>
    c.comment_text.toLowerCase().includes(company.name.toLowerCase())
  );
  const mentionRate = comments.length > 0 ? productMentions.length / comments.length : 0;

  if (mentionRate > CONFIG.productMentionRate.max + 0.1) {
    score -= 15;
    issues.push('Product mentioned too frequently (looks promotional)');
  }
  if (mentionRate < CONFIG.productMentionRate.min - 0.1 && comments.length > 2) {
    score -= 10;
    issues.push('Product mentioned too rarely (missing opportunities)');
  }

  // Check for variety in post titles
  if (posts.length > 1) {
    const titles = posts.map((p) => p.title.toLowerCase());
    const words = titles.join(' ').split(/\s+/);
    const uniqueWords = new Set(words.filter((w) => w.length > 3));
    if (uniqueWords.size < posts.length * 4) {
      score -= 10;
      issues.push('Post titles lack variety');
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    issues,
    rating: score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low',
  };
}

// Validate inputs before generation
export function validateInputs(company, personas, keywords) {
  const errors = [];

  if (!company.name?.trim()) {
    errors.push('Company name is required');
  }
  if (!company.description?.trim()) {
    errors.push('Company description is required');
  }
  if (!company.subreddits?.length) {
    errors.push('At least one subreddit is required');
  }
  if (personas.length < 2) {
    errors.push('At least 2 personas are required for natural conversations');
  }
  if (keywords.length < 3) {
    errors.push('At least 3 keywords are recommended for variety');
  }
  if (company.postsPerWeek > 7) {
    errors.push('More than 7 posts/week may look suspicious');
  }
  if (company.postsPerWeek < 1) {
    errors.push('At least 1 post per week is required');
  }

  // Check for duplicate usernames
  const usernames = personas.map((p) => p.username);
  if (new Set(usernames).size !== usernames.length) {
    errors.push('Persona usernames must be unique');
  }

  return errors;
}

export default {
  generateWeekCalendar,
  evaluateQuality,
  validateInputs,
  CONFIG,
  utils,
};
