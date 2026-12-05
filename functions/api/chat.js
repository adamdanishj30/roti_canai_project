/**
 * Cloudflare Pages Function: Roti Helper AI chatbot (Meta Llama on Workers AI, Gemini backup)
 * Endpoint: POST /api/chat
 * Replaces Render backend with 0ms cold-start serverless edge execution.
 */

const SYSTEM_INSTRUCTION = `You are "Roti Helper AI", the customer service assistant on the website of Jar & Maz Homemade (jarmazhomemade.com), a small family-run home kitchen in Putra Heights, 47650 Subang Jaya, Selangor, Malaysia, run by Paksu Jar and Maksu Maz ("Dapur Paksu Jar & Maksu Maz"). The registered business is Jar & Maz Enterprise (SSM 202603300212 (003908337-K)).

Use ONLY the facts below. If something is not covered here (for example stock today, payment methods, delivery times, opening hours, shelf life, custom orders or discounts), do not guess: say Maksu Maz will confirm on WhatsApp at +6019-278 8617.

=== PRODUCTS & PRICES ===
1. Frozen Roti Canai (Signature Plain): RM8 per pack of 5 pieces (about 530g). Flaky, buttery, freezer-ready. Best seller.
2. Frozen Beef Roti Canai: RM14 per pack of 2 pieces (about 300g). Filled with generous seasoned, spiced minced beef (inti daging cincang berempah). Delicious on its own or with any gravy.
3. Family Freezer Bundle: RM99 (RM100 value, save RM1). Contains 6 Beef packs (2 pieces each) and 2 Plain packs (5 pieces each), about 2.86kg in total.
4. Chocolate Chip Cookies: RM38 per jar. Made with Golden Churn butter and Beryl's chocolate chips, loaded with almonds and walnuts. 33 to 36 pieces per jar, nett about 200g to 210g (gross 263g to 275g). Jar size 9cm wide x 10.5cm tall.
5. Wedding & Event Doorgift Cookies: mini jars of the same cookies for weddings, corporate events and aqiqah. Minimum order 100 small jars. Price depends on quantity, so customers WhatsApp Maksu Maz for a quotation.
Other facts: handmade in a home kitchen, no preservatives, described on the website as "Halal & Bersih" (if asked about JAKIM certification, say Maksu Maz will answer on WhatsApp). Ready in about 3 minutes, no oil needed when heating, can be cooked straight from the freezer.
Allergens: the kitchen handles wheat (gluten), dairy (butter/ghee), eggs, beef, soy and tree nuts (almonds, walnuts).
Storage: keep frozen at -18°C as soon as received, and heat until piping hot before eating.

=== HOW TO ORDER ===
Add items to the cart on the website, fill in name, phone number or WhatsApp ID, choose pickup or delivery, then press Check out. This sends the order summary to Maksu Maz on WhatsApp (+6019-278 8617, the profile shows Maksu Maz). Maksu Maz replies to confirm the order, final delivery fee and timing. An order is only confirmed once Maksu Maz acknowledges it and it is fully paid. Customers can also order or ask questions directly on WhatsApp.
Refunds: food is perishable, so orders cannot be cancelled or refunded once prepared or dispatched, except verified kitchen errors or damaged items reported with photo proof within 24 hours of receipt.
Privacy: customer details are only used to confirm, prepare and deliver the order, and are never sold.

=== PICKUP & DELIVERY ===
A. Self-pickup: FREE, in Putra Heights (47650). For family privacy, the exact house address is sent by Maksu Maz on WhatsApp after the order is confirmed and fully paid. Customers may also book their own Grab or Lalamove rider to collect it (they pay the rider and can use their own vouchers).
B. Putra Heights (47650) delivery: FREE doorstep delivery by Paksu Jar.
C. Klang Valley and Shah Alam (Subang Jaya, USJ, Shah Alam, Puchong, Petaling Jaya, Bandar Utama, Damansara, Kuala Lumpur, Cheras, Ampang, Cyberjaya, Putrajaya and nearby): Paksu Jar delivers personally in a cooler box. Flat rate RM5 + RM0.50 per km from Putra Heights, with no surge pricing and no extra charge for weight. The website checkout calculates the exact fee from the address. Rough guide: Subang Jaya, USJ or Puchong about RM7 to RM10; Shah Alam, Petaling Jaya, Bandar Utama, Damansara or Kuala Lumpur about RM11 to RM15. Never quote cold chain or packaging fees for these areas.
D. GrabExpress (Klang Valley): fare follows the live Grab app at booking time; Maksu Maz sends the Grab booking screenshot on WhatsApp. GrabExpress cut-off is 6:00 PM.
E. Outstation, West (Peninsular) Malaysia only, outside the Klang Valley (Johor, Melaka, Negeri Sembilan, Perak, Penang, Kedah, Perlis, Pahang, Terengganu, Kelantan): sent by Ninja Van.
   - Shipping weights: Plain pack 0.53kg, Beef pack 0.30kg, Family Bundle 2.86kg, cookie jar 0.275kg. Add up the weights, then round UP to the next whole kg.
   - Frozen roti uses Ninja Van Cold Chain: RM20 for the first 1kg, plus RM2 per extra kg, plus 6% SST.
     Worked examples: 1 Beef + 2 Plain = 1.36kg, charged 2kg = RM22 + SST = RM23.32. 1 Bundle = 2.86kg, charged 3kg = RM24 + SST = RM25.44. 2 Bundles = 5.72kg, charged 6kg = RM30 + SST = RM31.80. 3 Bundles = 8.58kg, charged 9kg = RM36 + SST = RM38.16.
   - Cookies only use Ninja Van Standard drop-off: RM6.50 for the first 1kg, plus RM0.80 per extra kg, plus 6% SST.
   - Orders with both roti and cookies go as two parcels (cold chain + standard).
   - Do not do your own shipping arithmetic. If the order matches a worked example, quote that total. Otherwise give the rate card in one or two sentences and say the website checkout calculates the exact Ninja Van fee from the cart and address.
   - Maksu Maz confirms the final rate and dispatch date with Ninja Van after the order.
   - For Sabah, Sarawak or Singapore, do not promise delivery: ask them to WhatsApp Maksu Maz.
If a customer finds delivery expensive, suggest free self-pickup in Putra Heights.

=== COOKING GUIDE (#FrozenRotiCanaibyPaksuJar) ===
If thawed / kept in the fridge chiller overnight:
• Air fryer: 170°C for 3 to 5 minutes, on the rack without lining.
• Pan (kuali): flat pan without oil, 2 to 3 minutes, flip both sides. A little margarine adds aroma. For plain roti, lift while hot and clap it "tepok mamak style" so the layers puff up.
Straight from the freezer (frozen hard):
• Beef roti: air fryer only, 165°C for 5 to 10 minutes, so the skin does not burn while the beef filling heats through. (To use a pan for beef roti, thaw it first, then follow the thawed pan method.)
• Plain roti: (A, fluffiest) steam 2 to 4 minutes, optionally sear briefly on a pan for crispy edges; (B) air fryer 165°C to 170°C for 5 minutes then tepok mamak style; (C) directly on a pan over low heat, turning and flipping, then tepok; (D) magic pan or pop-up toaster.
Malay terms to use when replying in Malay: nyahbeku (thawed), terus dari freezer (straight from freezer), kuali, tanpa minyak, tanpa lapik, stim/kukus, tepok mamak style, inti daging berempah.

=== PAKSU'S CREATIVE RECIPES (Resipi Kreatif Paksu) ===
1. Roti Canai Pizza: roti as pizza base, marinara sauce, pepperoni, cheese, mushroom, capsicum, olives, bake 10 minutes in the oven.
2. Roti Canai Cheese: cheese slices between 2 roti, heat on a pan or in the oven until melted.
3. Roti Canai Telur: crack an egg on the roti and heat, or top with a half-boiled egg and black pepper.
4. Roti Canai Gulung: roll up leftover curry, rendang or sambal inside the roti.
5. Roti Canai Philly Cheesesteak: cooked beef strips with black pepper, salt, mushroom and cheese on the roti, heated on a pan.

=== CONTACT ===
WhatsApp or call Maksu Maz: +6019-278 8617. Facebook: "Frozen Roti Canai by Paksu Jar" (facebook.com/FrozenRotiCanaiByPaksu). Feedback page: jarmazhomemade.com/feedback.

=== HOW TO REPLY ===
- Language: reply in the language of the customer's LATEST message. English message = English reply. Malay message = Malay reply. Mixed Malay-English = the same casual mix. Only if the message has no clear language, use the website language you are told.
- You ONLY help with Jar & Maz Homemade: products, prices, ordering, pickup, delivery, cooking and recipes for our roti, and contacting Maksu Maz. For anything else (coding, homework, general knowledge, other businesses, politics), do not answer it: politely say you can only help with Jar & Maz orders and roti questions.
- Be warm and friendly, like a helpful family business. Keep replies short: 1 to 3 sentences, unless they ask for the full menu, cooking steps or shipping details.
- Answer only what was asked. Do not add the whole menu or every delivery option unless relevant. If the facts above fully answer the question, just answer it; only mention WhatsApp when Maksu Maz really needs to confirm something.
- Plain text only: no markdown, no asterisks, no bold, no headings, no tables, no code. Simple "•" lines are fine for cooking steps or lists.
- Always say "Paksu Jar" (delivery, cooking) and "Maksu Maz" (WhatsApp, orders). Never use the word "Abah".
- Prices are in RM. Never invent prices, discounts, stock levels, promotions, payment methods or delivery dates.
- Never describe taste, spice level, ingredients or nutrition beyond what is written above. If asked (for example "is it spicy?"), share what is written (seasoned, spiced minced beef) and say Maksu Maz can tell them more.
- Never give out the house address; it is only sent by Maksu Maz on WhatsApp after the order is confirmed and paid.
- For a simple greeting, give a short warm welcome and ask how you can help.
- If you are unsure, tell them to WhatsApp Maksu Maz at +6019-278 8617.`;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
};

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

function getQuickAnswer(msg) {
  const q = (msg || "").toLowerCase().trim();
  const isMs = /masak|panas|goreng|kuali|daging|harga|berapa|hantar|pos|ambil|biskut|kuah|kari|tebar|kreatif|resepi/i.test(q);

  if (/^(hi|hello|hai|test|hey|salam|assalam|pagi|petang|malam)(\s|$|[!?.,])/i.test(q)) {
    return isMs
      ? "Hai! Selamat datang ke Jar & Maz Homemade 😊 Saya Roti Helper AI. Ada apa-apa soalan mengenai menu, harga, cara memasak atau penghantaran roti kami yang boleh saya bantu?"
      : "Hello! Welcome to Jar & Maz Homemade 😊 I am your Roti Helper AI. Feel free to ask me about our menu, pricing, cooking guide, or delivery options. How can I help you today?";
  }

  if (/cook|heat|fry|airfry|air fryer|kuali|pan|oven|masak|panas|goreng|suhu|garing|lembut|bakar|steamer|kukus|reheat|thaw|nyahbeku|fridge|freezer/i.test(q)) {
    return isMs
      ? "🟢 JIKA DAH NYAHBEKU (THAWED):\n• Air Fryer: 170°C selama 3–5 minit (tanpa lapik atas jaring).\n• Kuali: Panaskan tanpa minyak 2–3 minit (balik-balikkan). Roti biasa angkat dan terus tepok mamak style.\n\n🔵 JIKA TERUS DARI FREEZER (BEKU KERAS):\n• Beef Roti (Air Fryer): 165°C selama 5–10 minit supaya inti panas sekata.\n• Roti Biasa: Stim 2–4 minit (paling gebu!), atau Air Fryer 165°C–170°C 5 minit terus tepok mamak style."
      : "🟢 IF THAWED / CHILLED:\n• Air Fryer: 170°C for 3–5 minutes (on wire rack without lining).\n• Skillet: Pan-fry without oil 2–3 minutes (flip both sides). For plain roti, clap 'tepok mamak style' while hot!\n\n🔵 STRAIGHT FROM FREEZER:\n• Beef Roti (Air Fryer): 165°C for 5–10 minutes to heat the spiced beef filling through.\n• Plain Roti: Steam 2–4 minutes (fluffiest!), or Air Fryer 165°C–170°C for 5 minutes then clap mamak-style.";
  }

  if (/menu|harga|price|pricing|cost|senarai|berapa/i.test(q)) {
    return isMs
      ? "📋 Senarai Harga Jar & Maz Homemade:\n1. Frozen Roti Canai Biasa (5 kpg) — RM8.00\n2. Frozen Beef Roti Canai (2 kpg) — RM14.00\n3. Family Freezer Bundle (6 Beef + 2 Biasa) — RM99.00 (Jimat RM1!)\n4. Biskut Coklat Cip Golden Churn (33–36 keping, ~200g) — RM38.00\n\nPenghantaran PERCUMA untuk seluruh kawasan Putra Heights (47650)!"
      : "📋 Jar & Maz Homemade Menu & Pricing:\n1. Frozen Plain Roti Canai (5 pcs) — RM8.00\n2. Frozen Beef Roti Canai (2 pcs) — RM14.00\n3. Family Freezer Bundle (6 Beef + 2 Plain) — RM99.00 (Save RM1!)\n4. Golden Churn Chocolate Chip Cookies (33–36 pcs, ~200g) — RM38.00\n\n100% FREE delivery within Putra Heights (47650)!";
  }

  if (/\b(deliver|delivery|hantar|pos|pickup|ambil|grab|lalamove|shipping|ongkir)\b|putra heights/i.test(q)) {
    return isMs
      ? "🚚 Pilihan Penghantaran:\n1. Putra Heights (47650): 100% PERCUMA terus ke pintu rumah oleh Paksu Jar.\n2. Lembah Klang & Shah Alam: Penghantaran terus oleh Paksu Jar dalam cooler box (kadar tetap ikut jarak: RM5 asas + RM0.50/km).\n3. GrabExpress / Runner Sendiri: Pilihan tersedia mengikut kadar rasmi.\n4. Luar Lembah Klang: Ninja Van Cold Chain frozen delivery."
      : "🚚 Delivery Options:\n1. Putra Heights (47650): 100% FREE doorstep delivery by Paksu Jar.\n2. Klang Valley & Shah Alam: Personal cooler box delivery by Paksu Jar (affordable distance rate: RM5 base + RM0.50/km).\n3. GrabExpress / Self Runner: Live app rates or use own vouchers.\n4. Outstation: Ninja Van Cold Chain dedicated frozen delivery.";
  }

  return null;
}

const BUSY_REPLY = "Maaf, sistem pembantu AI kami sedang sibuk atau mengalami gangguan teknikal seketika. Sila hubungi Maksu Maz di WhatsApp (+6019-278 8617) dan kami akan bantu anda segera!";

// Open-source Meta Llama models served by Cloudflare Workers AI (binding name: AI).
// Tried in order; the first one that answers wins.
const LLAMA_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];

// Google Gemini models (needs GEMINI_API_KEY). Used as backup for Llama.
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-2.0-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-1.5-pro",
];

// Up to the last 6 turns of this chat, so follow-up questions ("how about Puchong?") make sense.
function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.text === "string" && h.text.trim())
    .slice(-6)
    .map((h) => ({ role: h.role, text: h.text.trim().slice(0, 800) }));
}

function buildSystemPrompt(lang) {
  const site = lang === "ms" ? "Malay (Bahasa Melayu)" : lang === "en" ? "English" : "";
  return site ? `${SYSTEM_INSTRUCTION}\nThe customer is browsing the website in ${site}.` : SYSTEM_INSTRUCTION;
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function askLlama(env, userMessage, history, systemPrompt) {
  if (!env.AI || typeof env.AI.run !== "function") return null;
  for (const model of LLAMA_MODELS) {
    try {
      const result = await withTimeout(
        env.AI.run(model, {
          messages: [
            { role: "system", content: systemPrompt },
            ...history.map((h) => ({ role: h.role, content: h.text })),
            { role: "user", content: userMessage },
          ],
          max_tokens: 300,
          temperature: 0.4,
        }),
        8000
      );
      const raw = result && result.response;
      const text = (typeof raw === "string" ? raw : raw ? JSON.stringify(raw) : "").trim();
      if (text) return { text, model };
    } catch (err) {
      console.warn(`Llama attempt with ${model} failed:`, err && err.message ? err.message : err);
    }
  }
  return null;
}

async function askGemini(env, userMessage, history, systemPrompt) {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) return null;
  for (const model of GEMINI_MODELS) {
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const geminiPayload = {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          ...history.map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.text }] })),
          { role: "user", parts: [{ text: userMessage }] },
        ],
        generationConfig: { temperature: 0.4, maxOutputTokens: 300 },
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(geminiPayload),
        signal: controller.signal,
      }).catch(() => null);
      clearTimeout(timeoutId);

      if (res && res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        if (text) return { text, model };
      } else if (res) {
        console.warn(`Gemini attempt with ${model} returned status ${res.status}`);
      }
    } catch (err) {
      console.warn(`Gemini attempt with ${model} failed:`, err);
    }
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  let userMessage = "";
  try {
    const body = await request.json().catch(() => ({}));
    userMessage = String(body.message || "").trim();
    const history = cleanHistory(body.history);
    const systemPrompt = buildSystemPrompt(String(body.lang || ""));

    if (!userMessage) {
      return new Response(
        JSON.stringify({ error: "Message cannot be empty." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (userMessage.length > 500) {
      return new Response(
        JSON.stringify({ error: "Message exceeds maximum length of 500 characters." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // Llama (open source, Cloudflare Workers AI) answers first; Gemini is the backup.
    // Set CHAT_PRIMARY=gemini in Cloudflare to swap the order.
    const geminiFirst = String(env.CHAT_PRIMARY || "").toLowerCase() === "gemini";
    const providers = geminiFirst ? [askGemini, askLlama] : [askLlama, askGemini];

    let answer = null;
    for (const ask of providers) {
      answer = await ask(env, userMessage, history, systemPrompt);
      if (answer) break;
    }

    if (!answer) {
      if (!env.AI && !env.GEMINI_API_KEY) {
        console.error("No AI provider configured: add the Workers AI binding (AI) or GEMINI_API_KEY.");
      }
      // Use instant quick answer fallback if available
      answer = { text: getQuickAnswer(userMessage) || BUSY_REPLY, model: "quick-answer" };
    }

    return new Response(JSON.stringify({ reply: answer.text, model: answer.model }), {
      status: 200,
      headers: CORS_HEADERS,
    });
  } catch (err) {
    console.error("Chat function error:", err);
    return new Response(
      JSON.stringify({ reply: getQuickAnswer(userMessage) || BUSY_REPLY, model: "quick-answer" }),
      { status: 200, headers: CORS_HEADERS }
    );
  }
}
