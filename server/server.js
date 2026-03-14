const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Crisis keywords for safety filter
const CRISIS_KEYWORDS = [
  'suicide',
  'kill myself',
  'self harm',
  'end my life',
  'want to die',
  'kill myself',
  'end it',
  'no point living',
];

// Safety filter middleware
function detectCrisisKeywords(message) {
  const lowerMessage = message.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
}

// Crisis response
const CRISIS_RESPONSE = `I'm really sorry you're feeling this way. You deserve support. 

If you're in immediate danger, please contact:
- Local emergency services (911 in US)
- National Suicide Prevention Lifeline: 988 (US)
- Crisis Text Line: Text HOME to 741741
- International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/

Please reach out to a trusted person or professional. You're not alone.`;

// Generate contextual mock response based on conversation history
// This is used as fallback when OpenRouter API is unreachable
function generateContextualMockResponse(messages) {
  const latestMessage = messages[messages.length - 1].content.toLowerCase();
  
  // Detect context from conversation history
  const hasAskedAboutStress = messages.some(m => 
    m.content.toLowerCase().includes('stress') || 
    m.content.toLowerCase().includes('overwhelm')
  );
  
  const hasAskedAboutMood = messages.some(m => 
    m.content.toLowerCase().includes('feel') || 
    m.content.toLowerCase().includes('mood')
  );

  // Generate contextual response
  if (latestMessage.includes('thank') || latestMessage.includes('thanks')) {
    return "You're welcome! I'm here to support your emotional wellness journey. Feel free to share more whenever you need.";
  }
  
  if (latestMessage.includes('help') || latestMessage.includes('what can i do')) {
    if (hasAskedAboutStress) {
      return "Try taking a few deep breaths and breaking your tasks into smaller steps. Even a 2-minute pause can help reset your nervous system.";
    }
    return "I'm here to listen and support you. What specific area would you like to explore?";
  }
  
  if (latestMessage.includes('better') || latestMessage.includes('good')) {
    return "I'm glad to hear that! Keep building on this positive momentum. Small steps lead to meaningful change.";
  }
  
  if (latestMessage.includes('worse') || latestMessage.includes('bad')) {
    return "I hear you. It's okay to have difficult moments. What's one small thing you could do right now to care for yourself?";
  }

  // Default contextual response
  if (hasAskedAboutStress) {
    return "Stress is a natural response. Remember, you have the strength to navigate this. What's one thing that usually helps you feel calmer?";
  }
  
  if (hasAskedAboutMood) {
    return "Thank you for sharing how you're feeling. Emotional awareness is the first step toward well-being. I'm here to support you.";
  }

  return "I appreciate you sharing that with me. How does that make you feel? I'm here to listen and support your emotional wellness.";
}

// POST /api/chat - Reflective chat endpoint with session-based contextual memory
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    // Validate input
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Get the latest user message for crisis detection
    const latestMessage = messages[messages.length - 1];
    if (latestMessage.role !== 'user') {
      return res.status(400).json({ error: 'Last message must be from user' });
    }

    // Check for crisis keywords in latest message only
    // (Privacy: don't scan full history, only current message)
    if (detectCrisisKeywords(latestMessage.content)) {
      return res.json({ reply: CRISIS_RESPONSE, isCrisisResponse: true });
    }

    // Build conversation array for OpenRouter API
    // Include system prompt + full conversation history
    // This enables the AI to understand context from earlier messages in the session
    const conversationMessages = [
      {
        role: 'system',
        content: `You are Spring Lotus, a privacy-first mental wellness assistant.

You can reference earlier messages within the current session because the full conversation is provided to you.
You do not retain information after the session ends.

Do NOT say you lack conversational memory unless the user explicitly asks about long-term data storage.

Provide empathetic, non-clinical, non-diagnostic, supportive responses.
Encourage reflection, emotional awareness, and small positive actions.
Keep responses warm, supportive, and concise (2-3 sentences).
If the user expresses crisis-level distress, gently encourage seeking professional help.`,
      },
      // Include full conversation history for contextual awareness
      ...messages,
    ];

    // Call OpenRouter API with full conversation context
    // The AI will see the entire session history and can respond contextually
    let openrouterResponse;
    try {
      openrouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Spring Lotus - Mental Wellness',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          messages: conversationMessages, // Full conversation sent to AI
          temperature: 0.7,
          max_tokens: 300,
        }),
      });
    } catch (fetchError) {
      console.error('OpenRouter API connection error:', fetchError.message);
      // Fallback: Use mock response if API is unreachable
      // This allows testing without network access
      const mockReply = generateContextualMockResponse(messages);
      return res.json({ reply: mockReply, isCrisisResponse: false });
    }

    if (!openrouterResponse.ok) {
      console.error('OpenRouter API error:', openrouterResponse.status);
      // Fallback to mock response on API error
      const mockReply = generateContextualMockResponse(messages);
      return res.json({ reply: mockReply, isCrisisResponse: false });
    }

    const data = await openrouterResponse.json();
    const reply = data.choices[0].message.content;

    // Return response without storing anything on server
    // Memory exists only in React state on frontend
    // On page refresh or browser close, memory is automatically cleared
    res.json({ reply, isCrisisResponse: false });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/generate-cbt - Generate custom CBT exercise
app.post('/api/generate-cbt', async (req, res) => {
  try {
    const { thought } = req.body;

    if (!thought || !thought.trim()) {
      return res.status(400).json({ error: 'Thought is required' });
    }

    // Check for crisis keywords
    if (detectCrisisKeywords(thought)) {
      return res.json({
        distortion: 'Crisis detected',
        balancedReframe: CRISIS_RESPONSE,
        smallAction: 'Please reach out for help',
        isCrisisResponse: true,
      });
    }

    // Call OpenRouter API
    const openrouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Mental Wellness Assistant',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a supportive emotional wellness assistant specializing in CBT-style thought reframing.
Analyze the user's thought and provide:
1. The cognitive distortion (e.g., catastrophizing, all-or-nothing thinking)
2. A balanced, realistic reframe
3. A small 2-minute action step

Format your response as JSON with keys: distortion, balancedReframe, smallAction
Keep language warm and supportive, not clinical.`,
          },
          {
            role: 'user',
            content: `Please analyze this thought and provide a CBT-style reframe: "${thought}"`,
          },
        ],
        temperature: 0.7,
        max_tokens: 400,
      }),
    });

    if (!openrouterResponse.ok) {
      console.error('OpenRouter API error:', openrouterResponse.status);
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }

    const data = await openrouterResponse.json();
    const content = data.choices[0].message.content;

    // Parse JSON response
    try {
      const parsed = JSON.parse(content);
      res.json({
        distortion: parsed.distortion || 'Thought pattern identified',
        balancedReframe: parsed.balancedReframe || 'A more balanced perspective...',
        smallAction: parsed.smallAction || 'Take a moment to breathe',
        isCrisisResponse: false,
      });
    } catch (parseError) {
      // If JSON parsing fails, return the raw content
      res.json({
        distortion: 'Thought pattern identified',
        balancedReframe: content,
        smallAction: 'Take a moment to reflect',
        isCrisisResponse: false,
      });
    }
  } catch (error) {
    console.error('CBT generation error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  const keyPreview = process.env.OPENROUTER_API_KEY ? process.env.OPENROUTER_API_KEY.substring(0, 20) + '...' : 'NOT SET';
  console.log(`OpenRouter API Key loaded: ${keyPreview}`);
});
