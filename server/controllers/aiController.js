const PLATFORM_KNOWLEDGE = {
  brand: "QuikService",
  mainCategories: [
    "Home Cleaning",
    "Plumbing",
    "Electrical",
    "Carpentry",
    "Painting",
    "Moving",
  ],
  bookingFlow: [
    "1. Browse services or categories and select a service.",
    "2. Choose date, time slot, and address to create a Pending booking.",
    "3. A provider accepts the request (status becomes Accepted).",
    "4. Track milestones: Accepted -> On the Way -> In Progress -> Completed.",
    "5. After completion, customers can leave a 1-5 rating and review.",
  ],
  providerVerification:
    "Providers sign up, submit CNIC, phone, category, service area, and verification details, and are reviewed by an admin before full live assignment.",
  pricingNote:
    "Published starting rates or service-specific prices are shown on individual service listings; final charges depend on service scope and any extras agreed with the provider.",
};

function buildFallbackReply(message = "") {
  const q = String(message).toLowerCase();
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("rate") ||
    q.includes("charge")
  ) {
    return "Service listings show their published rates, while final charges depend on the work scope. Tip: before booking, note down the exact issue so you can share clear details with the provider.";
  }
  if (
    q.includes("category") ||
    q.includes("categories") ||
    q.includes("service")
  ) {
    return `We cover ${PLATFORM_KNOWLEDGE.mainCategories.join(", ")} and more subcategories. If you share what problem you're facing at home, I can help you figure out which service fits best.`;
  }
  if (q.includes("provider") || q.includes("verify") || q.includes("cnic")) {
    return "Providers sign up, submit their CNIC, phone, category, and verification details, and go through admin verification. Keeping your profile and skills clear helps customers trust your listing.";
  }
  return "Hey! I'm Quikit. I can help with QuikService categories, booking steps, and provider info—plus share practical tips on getting your home tasks or service listings sorted. What's on your mind?";
}

function sanitizeContents(history = [], currentMessage = "") {
  const cleaned = (Array.isArray(history) ? history : [])
    .slice(-6)
    .map((item) => ({
      role:
        item?.role === "assistant" || item?.role === "model" ? "model" : "user",
      parts: [
        {
          text: String(item?.text || "")
            .trim()
            .slice(0, 500),
        },
      ],
    }))
    .filter((item) => item.parts[0].text.length > 0);

  while (cleaned.length > 0 && cleaned[0].role !== "user") {
    cleaned.shift();
  }

  const last = cleaned[cleaned.length - 1];
  if (!last || last.role !== "user" || last.parts[0].text !== currentMessage) {
    cleaned.push({
      role: "user",
      parts: [{ text: currentMessage }],
    });
  }

  return cleaned;
}

export const askQuikitAssistant = async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    const cleanMessage = String(message || "").trim();

    if (!cleanMessage) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question for Quikit.",
      });
    }

    if (cleanMessage.length > 600) {
      return res.status(400).json({
        success: false,
        message: "Message is too long (max 600 characters).",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(200).json({
        success: true,
        reply: buildFallbackReply(cleanMessage),
        source: "fallback",
      });
    }

    const systemInstruction = `
You are Quikit, a friendly, helpful AI assistant for ${PLATFORM_KNOWLEDGE.brand}.
Give a natural, mixed response: combine accurate QuikService platform details with helpful AI explanations, practical advice, or general guidance when useful—avoid sounding robotic or repeating rigid canned lines.

QuikService Platform Context:
- Main Categories: ${PLATFORM_KNOWLEDGE.mainCategories.join(", ")}
- Booking Lifecycle: ${PLATFORM_KNOWLEDGE.bookingFlow.join(" ")}
- Provider Verification: ${PLATFORM_KNOWLEDGE.providerVerification}
- Pricing: ${PLATFORM_KNOWLEDGE.pricingNote}

Guidelines:
- Match the user's language and tone (English or Roman Urdu).
- Use helpful AI reasoning and practical tips naturally alongside platform info.
- Keep QuikService facts accurate (categories, milestones, verification flow).
- Do NOT invent fake booking confirmations or fake live provider availability/slots.
- Keep replies concise, clear, and easy to read.
`.trim();

    const contents = sanitizeContents(history, cleanMessage);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 450,
          },
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error response:", data?.error || data);
      return res.status(200).json({
        success: true,
        reply: buildFallbackReply(cleanMessage),
        source: "fallback",
      });
    }

    const replyText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || buildFallbackReply(cleanMessage);

    return res.status(200).json({
      success: true,
      reply: replyText,
      source: "gemini",
    });
  } catch (error) {
    console.error("Quikit AI error:", error);
    return res.status(200).json({
      success: true,
      reply: buildFallbackReply(req.body?.message),
      source: "fallback",
    });
  }
};

export const testGemini = async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(400).json({
        ok: false,
        reason: "GEMINI_API_KEY missing in .env",
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: "Reply in one short line: Gemini test successful." },
              ],
            },
          ],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        status: response.status,
        error: data?.error || data,
      });
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    return res.status(200).json({
      ok: true,
      reply: text,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: err.message,
    });
  }
};
