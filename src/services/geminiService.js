// Gemini AI Service for generating natural Reddit content
// Uses Google's Generative AI API

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent';

class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  async generateContent(prompt, options = {}) {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: options.temperature || 0.9,
          topK: options.topK || 40,
          topP: options.topP || 0.95,
          maxOutputTokens: options.maxTokens || 1024,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
        ]
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to generate content');
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  // Generate a Reddit post title and body
  async generatePost(context) {
    const { company, persona, keywords, subreddit } = context;
    
    const prompt = `You are writing a Reddit post for the subreddit ${subreddit}.

PERSONA: You are ${persona.username}. ${persona.info}

CONTEXT: You're looking for solutions related to: ${keywords.map(k => k.keyword).join(', ')}

PRODUCT TO SUBTLY DISCOVER (don't mention directly in post): ${company.name} - ${company.description}

Write a natural Reddit post asking for recommendations or discussing the topic. The post should:
1. Sound like a real person with the persona's background
2. Ask a genuine question or share a real problem
3. NOT mention ${company.name} - that will come in comments
4. Match the tone of ${subreddit} (casual, helpful community)
5. Be concise - Reddit users don't like walls of text

Respond in this exact JSON format:
{
  "title": "Your post title here (question format works best)",
  "body": "Your post body here (2-4 sentences max)"
}`;

    const response = await this.generateContent(prompt, { temperature: 0.85 });
    
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No valid JSON found');
    } catch (e) {
      // Fallback parsing
      console.warn('Failed to parse Gemini response, using fallback');
      return {
        title: `Best ${keywords[0]?.keyword || 'tool'} recommendations?`,
        body: `Looking for suggestions on ${keywords[0]?.keyword || 'this topic'}. What do you all use?`
      };
    }
  }

  // Generate a comment for a post
  async generateComment(context) {
    const { company, persona, post, parentComment, shouldMentionProduct, threadContext } = context;
    
    const mentionInstruction = shouldMentionProduct
      ? `IMPORTANT: Naturally recommend ${company.name} as something you've used. Be genuine, not salesy. Mention a specific benefit you experienced.`
      : `Do NOT mention ${company.name}. Just be a helpful community member sharing your experience or opinion.`;

    const replyContext = parentComment
      ? `You are REPLYING to this comment: "${parentComment.comment_text}"`
      : `You are writing a TOP-LEVEL comment on the post.`;

    const prompt = `You are commenting on a Reddit post.

PERSONA: You are ${persona.username}. ${persona.info}

POST TITLE: ${post.title}
POST BODY: ${post.body}

${replyContext}

${threadContext ? `THREAD SO FAR:\n${threadContext}` : ''}

${mentionInstruction}

Write a natural Reddit comment that:
1. Sounds like ${persona.username}'s voice and background
2. Is helpful and genuine
3. Uses casual Reddit language (okay to use "lol", "tbh", etc sparingly)
4. Is concise (1-3 sentences usually)
5. Feels like real conversation, not marketing

Respond with ONLY the comment text, no JSON or formatting.`;

    const response = await this.generateContent(prompt, { temperature: 0.9, maxTokens: 256 });
    
    // Clean up response
    return response.trim().replace(/^["']|["']$/g, '');
  }

  // Batch generate multiple comments for efficiency
  async generateCommentThread(context) {
    const { company, personas, post, numComments, postAuthor } = context;
    
    const availablePersonas = personas.filter(p => p.username !== postAuthor);
    
    const prompt = `You are generating a realistic Reddit comment thread.

POST by u/${postAuthor}:
Title: ${post.title}
Body: ${post.body}

PRODUCT TO ORGANICALLY DISCOVER: ${company.name} - ${company.description}

AVAILABLE COMMENTERS (use their voices):
${availablePersonas.map(p => `- ${p.username}: ${p.info}`).join('\n')}

Generate ${numComments} comments that form a natural conversation. Rules:
1. First 1-2 comments should be helpful but NOT mention the product
2. One comment should naturally recommend ${company.name} (not too salesy)
3. Maybe one "thanks, I'll check it out" type response
4. Vary comment lengths (some short like "+1" or "this", some longer)
5. Use realistic Reddit language
6. Don't have same person comment twice in a row
7. Some comments can be replies to other comments (indicate with "REPLY_TO: C1" etc)

Respond in this exact JSON format:
{
  "comments": [
    {
      "username": "commenter_username",
      "text": "comment text here",
      "replyTo": null
    },
    {
      "username": "another_user",
      "text": "replying to first comment",
      "replyTo": 0
    }
  ]
}`;

    const response = await this.generateContent(prompt, { temperature: 0.85, maxTokens: 1024 });
    
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.comments || [];
      }
      throw new Error('No valid JSON found');
    } catch (e) {
      console.warn('Failed to parse comment thread, using fallback');
      return this.generateFallbackComments(availablePersonas, company, numComments);
    }
  }

  generateFallbackComments(personas, company, count) {
    const templates = [
      { text: `I've been using ${company.name} for a few weeks now and it's pretty solid.`, mentionsProduct: true },
      { text: "Following this - also interested in recommendations.", mentionsProduct: false },
      { text: "Have you tried any AI tools for this? They've gotten pretty good.", mentionsProduct: false },
      { text: "+1, would love to hear what people are using", mentionsProduct: false },
      { text: `${company.name} has worked well for me. The AI actually understands what I want.`, mentionsProduct: true },
      { text: "Thanks for the suggestions everyone!", mentionsProduct: false },
    ];
    
    const comments = [];
    const shuffled = [...templates].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      comments.push({
        username: personas[i % personas.length].username,
        text: shuffled[i].text,
        replyTo: i > 0 && Math.random() > 0.5 ? 0 : null,
      });
    }
    
    return comments;
  }
}

// Export singleton instance
let geminiInstance = null;

export const initGemini = (apiKey) => {
  geminiInstance = new GeminiService(apiKey);
  return geminiInstance;
};

export const getGemini = () => {
  if (!geminiInstance) {
    throw new Error('Gemini not initialized. Call initGemini(apiKey) first.');
  }
  return geminiInstance;
};

export default GeminiService;
