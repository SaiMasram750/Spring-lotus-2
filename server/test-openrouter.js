require('dotenv').config({ path: __dirname + '/.env' });

async function testOpenRouter() {
  console.log("Testing OpenRouter API with key starting with:", process.env.OPENROUTER_API_KEY.substring(0, 15) + "...");
  try {
    const openrouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Spring Lotus - Mental Wellness',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: 'Hello, this is a test. Reply with "Working!" if you receive this.' }],
        temperature: 0.7,
        max_tokens: 50,
      }),
    });

    if (!openrouterResponse.ok) {
      console.error('OpenRouter API error:', openrouterResponse.status, openrouterResponse.statusText);
      const text = await openrouterResponse.text();
      console.error('Response body:', text);
      return;
    }

    const data = await openrouterResponse.json();
    console.log("Success! Response from API:");
    console.log(data.choices[0].message.content);
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

testOpenRouter();
