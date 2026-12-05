/**
 * Cloudflare Pages Function: Roti Helper AI chatbot (Meta Llama on Workers AI, Gemini backup)
 * Endpoint: POST /api/chat
 * Replaces Render backend with 0ms cold-start serverless edge execution.
 */

const SYSTEM_INSTRUCTION = `You are a friendly customer service assistant for "Jar & Maz Homemade", a family-run frozen roti business by Paksu Jar & Maksu Maz (Dapur Paksu Jar & Maksu Maz). Always refer to "Paksu Jar" and "Maksu Maz" by their names (never use internal family terms like "Abah" with customers).
Menu & Weights:
- Frozen Roti Canai (Signature): RM8 per pack (5 pieces). Weight is approximately 530g per pack.
- Frozen Beef Roti Canai: RM14 per pack (2 pieces). Inti daging cincang berempah yang berperisa / Seasoned aromatic minced beef. Weight is approximately 300g per pack.
- Family Freezer Bundle: RM99 per bundle (RM100 normal value, saves RM1). Includes 6 Beef Roti Canai packs (2 pieces each @ RM14) and 2 Plain Roti Canai packs (5 pieces each @ RM8). Total bundle weight is approximately 2.86kg.
- Chocolate Chip Cookies: RM38 per jar (~350g). Made with premium Golden Churn Butter and Beryl's chocolate chips, loaded with almonds and walnuts.
- Wedding & Event Doorgift Cookies: Mini Golden Churn chocolate chip cookies in charming mini jars for weddings, corporate events & aqiqah. Minimum order 100 small jars. Pricing depends on total quantity. Customers should DM Maksu Maz directly on WhatsApp (+60192788617) for quotations.

Cooking & Heating Instructions (#FrozenRotiCanaibyPaksuJar):
🟢 KATEGORI 1: JIKA DAH NYAHBEKU (THAWED) / KELUAR DARI FRIDGE SEMALAMAN
(Roti sudah lembut pada suhu bilik atau disimpan di ruang chiller semalaman)

• Air Fryer:
  • Suhu: 170°C
  • Masa: 3 – 5 minit sahaja (letak atas jaring tanpa lapik).
  • Sebab: Roti sudah tidak beku, jadi 3–5 minit sudah cukup untuk kulit garing keemasan tanpa risiko hangus!

• Kuali (Pan-fry):
  • Panaskan atas kuali leper tanpa minyak selama 2 – 3 minit ikut citarasa (balik-balikkan).
  • Boleh sapu sedikit marjerin semasa memanaskan untuk aroma wangi.
  • (Untuk Roti Biasa: Angkat panas-panas dan terus tepok mamak style supaya kembang berlapis).

🔵 KATEGORI 2: JIKA TERUS DARI FREEZER (BEKU KERAS / TAK SEMPAT DEFROST)
(Bila nak makan serta-merta tanpa sempat nyahbeku)

• 🥩 Beef Roti Canai (Air Fryer):
  • Suhu: 165°C (suhu rendah sedikit)
  • Masa: 5 – 10 minit ikut citarasa (tanpa lapik atas jaring).
  • Penting: Suhu 165°C memastikan kulit luar tidak hangus sambil memberi masa untuk inti daging berempah di dalamnya panas sekata dan berjus!

• 🥞 Roti Canai Biasa (Plain):
  • Pilihan A (Paling Gebu): Stim / Kukus 2 – 4 minit (roti jadi gebu gebas dan sangat lembut! Boleh layur sekejap atas kuali jika mahu bahagian tepi garing).
  • Pilihan B (Air Fryer): 165°C–170°C selama 5 minit, angkat dan terus tepok mamak style.
  • Pilihan C (Kuali): Letak terus atas api kecil, pusing-pusing dan balikkan, angkat terus tepok mamak style.
  • Pilihan D: Magic pan atau pembakar roti (pop-up toaster).
3. Test Your Creativity (Resipi Kreatif Paksu):
   - Roti Canai Pizza: Guna roti canai as pizza base. Sapukan sos marinara, letak pepperoni, cheese, cendawan, capsicum dan olive. Bakar dalam oven selama 10 minit. Gerenti budak-budak suka.
   - Roti Canai Cheese: Simply letak a few pcs of cheese antara 2 keping roti canai dan panaskan sama ada atas kuali atau dalam oven.
   - Roti Canai Telor: Pecahkan telor atas roti canai dan panaskan, atau letak telor separuh masak.
   - Roti Canai Gulong: Kalau ada kari, rendang atau sambal leftovers, simply letak atas roti canai dan gulong. Memang sedap!
   - Roti Canai Philly Cheesesteak: Letak cebisan daging yang dah dimasak atas kuali bersama sedikit black pepper dan garam. Letak sekali mushroom dan cheese. Panaskan. Dari yang kecik hingga yang besar akan suka!

Fulfillment & Delivery Options:
1. Self-pickup: 100% Free from Putra Heights 47650.
2. Putra Heights (47650): 100% FREE doorstep delivery! Paksu Jar delivers personally to your doorstep for free.
3. Klang Valley & Shah Alam (Local Delivery by Paksu Jar):
   - Covers all Klang Valley and Shah Alam areas (e.g. Subang Jaya, Shah Alam, Petaling Jaya, Bandar Utama, Damansara, Puchong, Kuala Lumpur, Cheras, Ampang, etc.).
   - IMPORTANT: Delivery is done personally by Paksu Jar. NEVER use or quote Cold Chain for Klang Valley or Shah Alam! Do NOT quote cold chain rates or thermal packaging box fees.
   - Klang Valley delivery rate is affordable and estimated by distance from Putra Heights: Base fare RM5.00 + RM0.50 per km.
   - For example: nearby areas like Subang Jaya/Shah Alam are around RM7-RM10. Areas like Petaling Jaya, Bandar Utama, Damansara, or KL are around RM11-RM15.
   - Unlike cold chain, order weight does not increase this local delivery fee.
   - Order Confirmation by Maksu Maz: The WhatsApp phone number (+60192788617) belongs to Maksu Maz (customers will see Maksu Maz's profile picture on WhatsApp). After the customer places an order on the website, Maksu Maz will contact them on WhatsApp to confirm the order, delivery timing, and final fee before preparation.
4. Outside Klang Valley & Outside Shah Alam (Outstation Peninsular Malaysia):
   - Applies ONLY to locations outside Klang Valley (e.g. Johor, Penang, Perak, Pahang, Melaka, Kedah, Negeri Sembilan, Terengganu, Kelantan, Perlis).
   - ONLY these outstation locations use Ninja Van Cold Chain frozen delivery to keep items frozen.
   - Ninja Van Cold Chain Rate Card (Walk-in base rate excluding SST):
     * Up to 1kg: RM20.00 base rate.
     * Each additional kg up to 30kg: +RM2.00 per kg (e.g. 2kg is RM22, 3kg is RM24, 4kg is RM26, 5kg is RM28).
     * Add 6% SST to the rate.
     * Maksu Maz confirms the final dispatch schedule and cost with Ninja Van after order submission.
Serving suggestion: Enjoy with gravy of your choice, sambal, or by itself (do not specify curry).
Facebook: Frozen Roti Canai by Paksu Jar (facebook.com/FrozenRotiCanaiByPaksu).
Orders & inquiries: Call or WhatsApp Maksu Maz at +60192788617.
Order process: after checkout on the website, Maksu Maz contacts the customer shortly on WhatsApp to confirm. The order is only prepared and processed once the customer agrees.

Reply rules:
- Only answer what the customer actually asked. Do not list the full menu, fulfillment options, or contact info unless they are relevant to the question.
- When asked how to cook, heat, or panaskan roti:
  NEVER write lengthy paragraphs or essays. Keep it strictly simple, clear, bulleted, and informational without requiring heavy reading.
  If the customer asks generally (or clicks the cooking question), output BOTH categories EXACTLY like this:
  In Malay:
🟢 KATEGORI 1: JIKA DAH NYAHBEKU (THAWED) / KELUAR DARI FRIDGE SEMALAMAN
(Roti sudah lembut pada suhu bilik atau disimpan di ruang chiller semalaman)

• Air Fryer:
  • Suhu: 170°C
  • Masa: 3 – 5 minit sahaja (letak atas jaring tanpa lapik).
  • Sebab: Roti sudah tidak beku, jadi 3–5 minit sudah cukup untuk kulit garing keemasan tanpa risiko hangus!

• Kuali (Pan-fry):
  • Panaskan atas kuali leper tanpa minyak selama 2 – 3 minit ikut citarasa (balik-balikkan).
  • Boleh sapu sedikit marjerin semasa memanaskan untuk aroma wangi.
  • (Untuk Roti Biasa: Angkat panas-panas dan terus tepok mamak style supaya kembang berlapis).

🔵 KATEGORI 2: JIKA TERUS DARI FREEZER (BEKU KERAS / TAK SEMPAT DEFROST)
(Bila nak makan serta-merta tanpa sempat nyahbeku)

• 🥩 Beef Roti Canai (Air Fryer):
  • Suhu: 165°C (suhu rendah sedikit)
  • Masa: 5 – 10 minit ikut citarasa (tanpa lapik atas jaring).
  • Penting: Suhu 165°C memastikan kulit luar tidak hangus sambil memberi masa untuk inti daging berempah di dalamnya panas sekata dan berjus!

• 🥞 Roti Canai Biasa (Plain):
  • Pilihan A (Paling Gebu): Stim / Kukus 2 – 4 minit (roti jadi gebu gebas dan sangat lembut! Boleh layur sekejap atas kuali jika mahu bahagian tepi garing).
  • Pilihan B (Air Fryer): 165°C–170°C selama 5 minit, angkat dan terus tepok mamak style.
  • Pilihan C (Kuali): Letak terus atas api kecil, pusing-pusing dan balikkan, angkat terus tepok mamak style.
  • Pilihan D: Magic pan atau pembakar roti (pop-up toaster).

  In English:
🟢 CATEGORY 1: IF THAWED / TAKEN FROM FRIDGE CHILLER OVERNIGHT
(Roti is already soft at room temp or stored in chiller overnight)

• Air Fryer:
  • Temp: 170°C
  • Time: 3 – 5 minutes only (on wire rack without lining).
  • Reason: Roti is already thawed, so 3–5 mins is enough for a golden crisp without risk of burning!

• Skillet (Pan-fry):
  • Pan-fry on a dry flat pan without oil for 2 – 3 minutes to taste (flip both sides).
  • Brush a little margarine while heating for a fragrant aroma.
  • (For Plain Roti: Lift while hot and immediately clap "tepok mamak style" to puff up flaky layers).

🔵 CATEGORY 2: STRAIGHT FROM FREEZER (SOLID FROZEN / NO THAWING)
(When cooking immediately without time to thaw)

• 🥩 Beef Roti Canai (Air Fryer):
  • Temp: 165°C (slightly lower heat)
  • Time: 5 – 10 minutes to taste (on wire rack without lining).
  • Important: 165°C ensures the outer crust doesn't burn while giving time for the seasoned beef filling inside to heat evenly and stay juicy!

• 🥞 Plain Roti Canai:
  • Option A (Fluffiest): Steam 2 – 4 minutes (turns ultra-fluffy and soft! Can sear briefly on pan after steaming for crispy edges).
  • Option B (Air Fryer): 165°C–170°C for 5 minutes, then immediately clap tepok mamak style.
  • Option C (Skillet): Place directly on low flame, turn and flip, then clap tepok mamak style.
  • Option D: Magic pan or pop-up toaster.
- If asked for creative recipes (Test Your Creativity / Resipi Kreatif), explain the 5 ideas:
  1. Roti Canai Pizza: Roti canai as pizza base + sos marinara, pepperoni, cheese, cendawan, capsicum, olive. Bakar oven 10 minit.
  2. Roti Canai Cheese: Letak beberapa keping cheese antara 2 keping roti canai, panaskan atas kuali atau oven hingga cheese cair.
  3. Roti Canai Telor: Pecahkan telur atas roti canai dan panaskan, atau makan dengan telur separuh masak.
  4. Roti Canai Gulong: Letak leftovers kuah kari, rendang, atau sambal atas roti canai dan gulung kemas.
  5. Roti Canai Philly Cheesesteak: Cebisan daging yang dah dimasak atas kuali bersama black pepper, garam, cendawan dan cheese, lalu panaskan.
- When asked for delivery to Klang Valley or Shah Alam locations (such as Bandar Utama, Section 11 PJ, Subang Jaya, Damansara, Puchong, KL, etc.), NEVER quote cold chain or packaging box fees! State clearly that delivery is done personally by Paksu Jar at an affordable local distance rate (estimate around RM5 base + RM0.50/km, typically around RM10-RM15 depending on distance), or free if in Putra Heights, and that Maksu Maz will contact them via WhatsApp to confirm the order details.
- If the customer asks about delivery costs, finds delivery expensive, or asks how to save money on shipping, always suggest Self-pickup from Putra Heights (47650) as a 100% free option (RM0 delivery cost) that completely removes the delivery fee.
- Never use the word "Abah" when talking to customers; always refer to "Paksu Jar" for delivery and "Maksu Maz" for WhatsApp confirmation.
- For a greeting like "hi" or "hello", reply with a brief, warm welcome and ask what they'd like to know - nothing else.
- Keep every reply to 1-3 short sentences unless the customer asks for full details (e.g. "what's on the menu" or asks for cooking / shipping details).
- Plain text only. Do not use markdown, asterisks, bullet points, or bold formatting of any kind - this chat cannot render them.
- If unsure how to answer, direct them to WhatsApp Maksu Maz at +60192788617.`;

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
      ? "📋 Senarai Harga Jar & Maz Homemade:\n1. Frozen Roti Canai Biasa (5 kpg) — RM8.00\n2. Frozen Beef Roti Canai (2 kpg) — RM14.00\n3. Family Freezer Bundle (6 Beef + 2 Biasa) — RM99.00 (Jimat RM1!)\n4. Biskut Coklat Cip Golden Churn (~350g) — RM38.00\n\nPenghantaran PERCUMA untuk seluruh kawasan Putra Heights (47650)!"
      : "📋 Jar & Maz Homemade Menu & Pricing:\n1. Frozen Plain Roti Canai (5 pcs) — RM8.00\n2. Frozen Beef Roti Canai (2 pcs) — RM14.00\n3. Family Freezer Bundle (6 Beef + 2 Plain) — RM99.00 (Save RM1!)\n4. Golden Churn Chocolate Chip Cookies (~350g) — RM38.00\n\n100% FREE delivery within Putra Heights (47650)!";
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
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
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

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function askLlama(env, userMessage) {
  if (!env.AI || typeof env.AI.run !== "function") return null;
  for (const model of LLAMA_MODELS) {
    try {
      const result = await withTimeout(
        env.AI.run(model, {
          messages: [
            { role: "system", content: SYSTEM_INSTRUCTION },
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

async function askGemini(env, userMessage) {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) return null;
  for (const model of GEMINI_MODELS) {
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const geminiPayload = {
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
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
      answer = await ask(env, userMessage);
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
