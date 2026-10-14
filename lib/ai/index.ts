export interface AIContentRequest {
  businessName?: string;
  industry?: string;
  topic: string;
  objective?: string;
  targetAudience?: string;
  platforms: string[]; // e.g. ["INSTAGRAM", "LINKEDIN", "X"]
  contentType: string; // e.g. "Promotional post", "Product announcement", etc.
  tone?: string;
  language?: string;
  captionLength?: "short" | "medium" | "long";
  keywords?: string[];
  hashtags?: string[];
  callToAction?: string;
  offerDetails?: string;
  brandRules?: {
    prohibitedPhrases?: string;
    preferredHashtags?: string;
    writingStyle?: string;
  };
}

export interface PlatformVariantOutput {
  platform: string;
  caption: string;
  hashtags: string[];
  characterCount: number;
  hook: string;
  callToAction: string;
}

export interface AIContentResponse {
  headline: string;
  hook: string;
  mainMessage: string;
  callToAction: string;
  hashtags: string[];
  imagePrompt: string;
  suggestedPostingTime: string;
  platformVariants: PlatformVariantOutput[];
  isDemo: boolean;
  provider: string;
  model: string;
}

export interface AIImageRequest {
  prompt: string;
  businessCategory?: string;
  visualStyle: string; // Photorealistic, Minimal, Editorial, Modern commercial, Illustration, Luxury, Playful
  aspectRatio: "1:1" | "4:5" | "16:9" | "9:16";
  brandColors?: string[];
  overlayText?: string;
  destinationPlatform?: string;
}

export interface AIImageResponse {
  url: string;
  aspectRatio: string;
  prompt: string;
  style: string;
  isDemo: boolean;
  provider: string;
  attribution?: string;
}

// Curated high quality high-resolution stock imagery for realistic demo mode across categories
const DEMO_IMAGE_COLLECTIONS: Record<string, string[]> = {
  cafe: [
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
  ],
  food: [
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
  ],
  ecommerce: [
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80",
  ],
  technology: [
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  ],
  agency: [
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
  ],
  general: [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
  ],
};

export async function generateContent(
  req: AIContentRequest
): Promise<AIContentResponse> {
  const provider = (process.env.AI_TEXT_PROVIDER || "demo").toLowerCase();
  const apiKey = process.env.AI_TEXT_API_KEY;

  if (provider === "gemini" && apiKey) {
    try {
      return await generateGeminiContent(req, apiKey);
    } catch (err) {
      console.warn("Gemini API call failed, falling back to demo engine:", err);
    }
  }

  if (provider === "openai" && apiKey) {
    try {
      return await generateOpenAIContent(req, apiKey);
    } catch (err) {
      console.warn("OpenAI API call failed, falling back to demo engine:", err);
    }
  }

  // Realistic Demo AI Content Generation Engine
  return generateDemoContent(req);
}

function generateDemoContent(req: AIContentRequest): AIContentResponse {
  const business = req.businessName || "Brew Haven Cafe";
  const topic = req.topic || "Weekend Special Artisanal Brews";
  const tone = req.tone || "Friendly, modern, and energetic";
  const audience = req.targetAudience || "Students and young professionals";
  const platforms = req.platforms?.length ? req.platforms : ["INSTAGRAM", "LINKEDIN", "X"];

  const headline = `Experience the Craft at ${business}: ${topic}`;
  const hook = `Ever wondered what happens when artisanal passion meets your morning routine? ☕✨`;
  const mainMessage = `At ${business}, we believe every sip tells a story. Whether you need an energetic kickstart for deep work or a cozy corner to connect with friends, our new ${topic} is crafted specifically for ${audience}. Made fresh with ethically sourced beans and roasted to perfection.`;
  const callToAction = req.callToAction || `Visit us today or tap the link in bio to explore our secret menu!`;

  const commonHashtags = [
    `#${business.replace(/[^a-zA-Z0-9]/g, "")}`,
    "#ArtisanCraft",
    "#WeekendVibes",
    "#LocalFavorites",
    "#CommunityFirst",
  ];
  if (req.hashtags?.length) {
    commonHashtags.push(...req.hashtags);
  }

  const platformVariants: PlatformVariantOutput[] = platforms.map((plat) => {
    switch (plat.toUpperCase()) {
      case "INSTAGRAM":
        return {
          platform: "INSTAGRAM",
          hook: `✨ Stop scrolling — your caffeine upgrade has arrived at ${business}!`,
          caption: `✨ Stop scrolling — your caffeine upgrade has arrived!\n\n${mainMessage}\n\n📍 Drop by our Bengaluru cafe or tap the link in our bio for today's special pour!\n\nWhat’s your go-to weekend order? Let us know in the comments below! 👇`,
          hashtags: [...commonHashtags, "#InstaCoffee", "#CafeLife", "#BengaluruEats", "#CoffeeCulture"],
          characterCount: 380,
          callToAction: "Tap link in bio",
        };
      case "X":
        return {
          platform: "X",
          hook: `Fresh brew alert from ${business}.`,
          caption: `Fresh brew alert! ☕\n\n${topic} is now officially pouring at ${business}. Built for ${audience} who take their coffee seriously.\n\nDrop in today or order via link below. What's in your cup? 👇`,
          hashtags: commonHashtags.slice(0, 3),
          characterCount: 215,
          callToAction: "Visit link below",
        };
      case "LINKEDIN":
        return {
          platform: "LINKEDIN",
          hook: `Building community through quality and craft: Lessons from ${business}.`,
          caption: `Building community through quality and craft: Lessons from ${business}.\n\nWhen we conceptualized "${topic}", our objective wasn't just another offering — it was creating a third space for ${audience} to recharge, innovate, and connect.\n\nGreat work requires great fuel. Here is to mindful productivity and sustainable local craftsmanship.\n\n${callToAction}`,
          hashtags: ["#Entrepreneurship", "#CommunityBuilding", "#LocalBusiness", "#WorkplaceWellness"],
          characterCount: 460,
          callToAction: "Connect and visit us",
        };
      case "FACEBOOK":
        return {
          platform: "FACEBOOK",
          hook: `Looking for your new favorite weekend hangout? ${business} has you covered!`,
          caption: `Looking for your new favorite hangout? ${business} has you covered!\n\n${mainMessage}\n\nTag a friend who can't survive without their daily brew! ☕❤️\n\n${callToAction}`,
          hashtags: commonHashtags.slice(0, 4),
          characterCount: 340,
          callToAction: "Learn More",
        };
      case "PINTEREST":
        return {
          platform: "PINTEREST",
          hook: `Aesthetic cafe vibes and artisanal coffee guide at ${business}`,
          caption: `Aesthetic cafe vibes and artisanal coffee guide.\n\n${mainMessage}\n\nSave this pin for your next cafe hopping tour in the city!`,
          hashtags: ["#CafeAesthetics", "#CoffeeInspo", "#FoodieFinds", "#CoffeeGuide"],
          characterCount: 220,
          callToAction: "Save Pin",
        };
      default:
        return {
          platform: plat,
          hook,
          caption: `${hook}\n\n${mainMessage}\n\n${callToAction}`,
          hashtags: commonHashtags,
          characterCount: 320,
          callToAction,
        };
    }
  });

  return {
    headline,
    hook,
    mainMessage,
    callToAction,
    hashtags: commonHashtags,
    imagePrompt: `A warm, beautifully lit commercial food photograph of ${topic} inside ${business}, natural morning sunlight streaming across a wooden table with latte art, shallow depth of field, 8k resolution, cinematic lighting`,
    suggestedPostingTime: "Tomorrow at 10:30 AM (Peak Audience Active Time)",
    platformVariants,
    isDemo: true,
    provider: "demo-simulator",
    model: "Social.ai-SmartEngine-v1",
  };
}

async function generateGeminiContent(
  req: AIContentRequest,
  apiKey: string
): Promise<AIContentResponse> {
  const model = process.env.AI_TEXT_MODEL || "gemini-1.5-flash";
  const prompt = `You are a world-class social media strategist and copywriter for Social.ai.
Generate a structured social media campaign in valid JSON format for the following business:
Business Name: ${req.businessName || "Social.ai Client"}
Industry: ${req.industry || "General"}
Topic: ${req.topic}
Campaign Objective: ${req.objective || "Engagement & Growth"}
Target Audience: ${req.targetAudience || "General"}
Tone: ${req.tone || "Friendly & Professional"}
Target Platforms: ${req.platforms.join(", ")}
Content Type: ${req.contentType}
Call to Action: ${req.callToAction || "Default CTA"}
Brand Rules / Prohibited words: ${req.brandRules?.prohibitedPhrases || "None"}

Respond strictly with valid JSON with the following structure (do NOT include markdown code fences or backticks):
{
  "headline": "...",
  "hook": "...",
  "mainMessage": "...",
  "callToAction": "...",
  "hashtags": ["#tag1", "#tag2"],
  "imagePrompt": "...",
  "suggestedPostingTime": "...",
  "platformVariants": [
    {
      "platform": "INSTAGRAM",
      "hook": "...",
      "caption": "...",
      "hashtags": ["#..."],
      "characterCount": 120,
      "callToAction": "..."
    }
  ]
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.statusText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(text);

  return {
    ...parsed,
    isDemo: false,
    provider: "Google Gemini",
    model,
  };
}

async function generateOpenAIContent(
  req: AIContentRequest,
  apiKey: string
): Promise<AIContentResponse> {
  const model = process.env.AI_TEXT_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: "You are an elite social media director. Output only valid JSON.",
        },
        {
          role: "user",
          content: `Generate structured post for ${req.businessName}: ${req.topic} across ${req.platforms.join(", ")}. Return headline, hook, mainMessage, callToAction, hashtags, imagePrompt, suggestedPostingTime, platformVariants.`,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API error: ${res.statusText}`);
  }

  const data = await res.json();
  const content = data.choices[0].message.content;
  const parsed = JSON.parse(content);

  return {
    ...parsed,
    isDemo: false,
    provider: "OpenAI",
    model,
  };
}

export async function generateImage(
  req: AIImageRequest
): Promise<AIImageResponse> {
  const provider = (process.env.AI_IMAGE_PROVIDER || "demo").toLowerCase();
  const apiKey = process.env.AI_IMAGE_API_KEY;

  if (provider === "openai" && apiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "dall-e-3",
          prompt: `${req.prompt}, style: ${req.visualStyle}`,
          n: 1,
          size: req.aspectRatio === "16:9" ? "1792x1024" : "1024x1024",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          url: data.data[0].url,
          aspectRatio: req.aspectRatio,
          prompt: req.prompt,
          style: req.visualStyle,
          isDemo: false,
          provider: "OpenAI DALL-E 3",
        };
      }
    } catch (e) {
      console.warn("Live image generation failed, falling back to demo asset:", e);
    }
  }

  // Realistic Demo Image Provider using thematic high-res photo assets
  const category = (req.businessCategory || "cafe").toLowerCase();
  const pool = DEMO_IMAGE_COLLECTIONS[category] || DEMO_IMAGE_COLLECTIONS.cafe;
  const selectedUrl = pool[Math.floor(Math.random() * pool.length)];

  return {
    url: selectedUrl,
    aspectRatio: req.aspectRatio,
    prompt: req.prompt,
    style: req.visualStyle,
    isDemo: true,
    provider: "Social.ai-CreativeCanvas-Demo",
    attribution: "Demo Mode Asset (Unsplash Social Commercial License)",
  };
}
