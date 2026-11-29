/**
 * Cloudflare Pages Function: Receipt OCR & Expense Item Extractor
 * Endpoint: POST /api/receipt
 * Extracts line items, quantities, prices, and tax structure from receipt photos or text
 * using Gemini Vision, with deterministic Malaysian receipt text fallback.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
};

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : fallback;
}

function isNonBusinessItem(name) {
  return /\b(toothbrush|berus\s*gigi|toothpaste|ubat\s*gigi|shampoo|syampu|sabun|soap|shower|deodorant|tissue|tisu|pampers|diaper|detergent|pencuci|bleach|clorox|panadol|ubat|snack|candy|gula-gula|cigarette|rokok|topup|reload)\b/i.test(
    String(name || "")
  );
}

function isLikelyIngredient(name) {
  if (isNonBusinessItem(name)) return false;
  return /\b(butter|mentega|golden\s*churn|anchor|lurpak|margarine|marjerin|planta|flour|tepung|egg|telur|choc|chocolate|coklat|beryl|almond|badam|walnut|ghee|minyak\s*sapi|qbb|beef|daging|rempah|spice|curry|kari|sugar|gula|salt|garam|milk|susu|cream|krim|oil|minyak|baking|soda|vanilla|esen|yeast|yis|jar|bekas|botol|plastik|plastic|bag|beg|sticker|stiker|box|kotak|parchment|onion|bawang|garlic)\b/i.test(
    String(name || "")
  );
}

function parseReceiptTextFallback(rawText, catalog = []) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return null;

  let storeName = "";
  let receiptDate = "";
  let subtotal = 0;
  let taxAmount = 0;
  let rounding = 0;
  let receiptTotal = 0;
  let taxLabel = "";
  let taxIndex = -1;
  let totalIndex = -1;
  const items = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i <= 2 && !storeName && !/\d{2}\.\d{2}/.test(line) && line.length >= 3) {
      storeName = line;
    }
    const dm = line.match(/\b(\d{4})[-/](\d{2})[-/](\d{2})\b/) || line.match(/\b(\d{2})[-/](\d{2})[-/](\d{4})\b/);
    if (dm && !receiptDate) {
      receiptDate = dm[1].length === 4 ? `${dm[1]}-${dm[2]}-${dm[3]}` : `${dm[3]}-${dm[2]}-${dm[1]}`;
    }

    const amtMatch = line.match(/(?:RM\s*)?(-?\d+(?:,\d{3})*\.\d{2})\s*[A-Z]{0,2}$/i);
    if (!amtMatch) continue;
    const val = num(amtMatch[1].replace(/,/g, ""), 0);
    const labelPart = line.slice(0, amtMatch.index).trim();

    if (/^(?:grand\s*)?total\b|jumlah\s*(?:besar)?\b|net\s*total\b/i.test(labelPart)) {
      receiptTotal = val;
      totalIndex = i;
      continue;
    }
    if (/^sub\s*-?\s*total\b|jumlah\s*kecil\b/i.test(labelPart)) {
      subtotal = val;
      continue;
    }
    if (/\b(sst|gst|vat|tax|cukai|service\s*chg|srv\s*tax)\b/i.test(labelPart)) {
      taxAmount = Math.max(0, val);
      taxLabel = labelPart.replace(/[:\-]+$/, "").trim() || "SST/Tax";
      taxIndex = i;
      continue;
    }
    if (/\b(round(?:ing)?|genap|adj(?:ustment)?)\b/i.test(labelPart)) {
      rounding = val;
      continue;
    }
    if (/\b(cash|tunai|change|baki|card|visa|master|duitnow|qrpay|ewallet|paid|tender)\b/i.test(labelPart)) {
      continue;
    }

    if (labelPart.length >= 2 && val > 0) {
      let qty = 1;
      let cleanName = labelPart;
      const qtyLead = cleanName.match(/^(\d+(?:\.\d+)?)\s*[xX*]\s+(.+)$/);
      const qtyTrail = cleanName.match(/^(.+?)\s+[xX*]\s*(\d+(?:\.\d+)?)$/);
      if (qtyLead) {
        qty = Number(qtyLead[1]) || 1;
        cleanName = qtyLead[2].trim();
      } else if (qtyTrail) {
        cleanName = qtyTrail[1].trim();
        qty = Number(qtyTrail[2]) || 1;
      }
      const unitPrice = Math.round((val / qty) * 100) / 100;
      const needed = isLikelyIngredient(cleanName) || (!isNonBusinessItem(cleanName) && catalog.some((c) => cleanName.toLowerCase().includes(c.name.toLowerCase().split(" ")[0])));
      const matched = catalog.find((c) => cleanName.toLowerCase().includes(c.name.toLowerCase().split("(")[0].trim().toLowerCase()));
      items.push({
        name: cleanName,
        matchedCatalogId: matched ? matched.id : null,
        category: matched ? matched.category : "other",
        qty,
        unitPrice,
        lineTotal: val,
        isNeeded: needed,
        reason: isNonBusinessItem(cleanName)
          ? "Personal / non-business item — skipped"
          : needed
          ? "Ingredient / kitchen supply"
          : "Verify if needed for kitchen",
      });
    }
  }

  if (!items.length) return null;

  let taxMode = "none";
  if (taxAmount > 0) {
    if (taxIndex > totalIndex && totalIndex >= 0) {
      taxMode = "included_in_items";
    } else {
      taxMode = "added_after_subtotal";
    }
  }

  return reconcileTaxMode({
    storeName,
    receiptDate,
    rawText,
    items,
    subtotal,
    taxAmount,
    taxLabel,
    taxMode,
    rounding,
    receiptTotal,
    notes: "Extracted via receipt text parser — please verify items & tax.",
  });
}

function reconcileTaxMode(parsed) {
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  const sumLines = items.reduce((s, it) => s + num(it.lineTotal, num(it.qty, 1) * num(it.unitPrice, 0)), 0);
  const taxAmount = Math.max(0, num(parsed.taxAmount, 0));
  const rounding = num(parsed.rounding, 0);
  const receiptTotal = num(parsed.receiptTotal, 0);
  const subtotal = num(parsed.subtotal, 0);

  let taxMode = parsed.taxMode;
  if (!["included_in_items", "added_after_subtotal", "none"].includes(taxMode)) {
    taxMode = taxAmount > 0 ? "added_after_subtotal" : "none";
  }

  if (taxAmount <= 0) {
    taxMode = "none";
  } else if (receiptTotal > 0 && sumLines > 0) {
    const errIncluded = Math.abs(sumLines + rounding - receiptTotal);
    const errAdded = Math.abs(sumLines + taxAmount + rounding - receiptTotal);
    const errSubAdded = subtotal > 0 ? Math.abs(subtotal + taxAmount + rounding - receiptTotal) : Infinity;

    if (errIncluded <= 0.15 && errIncluded < errAdded) {
      taxMode = "included_in_items";
    } else if (errAdded <= 0.15 || errSubAdded <= 0.15) {
      taxMode = "added_after_subtotal";
    } else if (errIncluded < errAdded) {
      taxMode = "included_in_items";
    } else {
      taxMode = "added_after_subtotal";
    }
  }

  return {
    storeName: String(parsed.storeName || "").trim(),
    receiptDate: /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.receiptDate || "")) ? parsed.receiptDate : "",
    rawText: String(parsed.rawText || "").trim(),
    items: items.map((it) => {
      const q = Number(it.qty) > 0 ? Math.round(Number(it.qty) * 1000) / 1000 : 1;
      let lineTotal = num(it.lineTotal, 0);
      let unitPrice = num(it.unitPrice, 0);
      if (lineTotal <= 0 && unitPrice > 0) lineTotal = Math.round(q * unitPrice * 100) / 100;
      if (unitPrice <= 0 && lineTotal > 0) unitPrice = Math.round((lineTotal / q) * 100) / 100;
      return {
        name: String(it.name || "Unknown Item").trim(),
        matchedCatalogId: it.matchedCatalogId ? String(it.matchedCatalogId).trim() : null,
        category: ["cookies", "roti", "packaging", "other"].includes(it.category) ? it.category : "other",
        qty: q,
        unitPrice,
        lineTotal,
        isNeeded: Boolean(it.isNeeded),
        reason: String(it.reason || "").trim(),
      };
    }),
    subtotal: subtotal > 0 ? subtotal : Math.round(sumLines * 100) / 100,
    taxAmount,
    taxLabel: String(parsed.taxLabel || (taxAmount > 0 ? "Tax / SST" : "")).trim(),
    taxMode,
    rounding,
    receiptTotal:
      receiptTotal > 0
        ? receiptTotal
        : Math.round((sumLines + (taxMode === "added_after_subtotal" ? taxAmount : 0) + rounding) * 100) / 100,
    notes: String(parsed.notes || "").trim(),
  };
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const imageBase64Raw = String(body.imageBase64 || "").trim();
    const receiptText = String(body.receiptText || "").trim();
    const catalog = Array.isArray(body.catalogItems) ? body.catalogItems.slice(0, 50) : [];

    if (!imageBase64Raw && !receiptText) {
      return new Response(
        JSON.stringify({ error: "Please provide a receipt image or receipt text." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    let mimeType = String(body.mimeType || "image/jpeg").trim();
    let base64Data = imageBase64Raw;
    const dataUrlMatch = imageBase64Raw.match(/^data:([^;]+);base64,(.+)$/s);
    if (dataUrlMatch) {
      mimeType = dataUrlMatch[1];
      base64Data = dataUrlMatch[2];
    }

    if (base64Data && !["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(mimeType)) {
      return new Response(
        JSON.stringify({ error: "Unsupported image type. Please upload a JPG, PNG, or WebP image." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (base64Data.length > 6 * 1024 * 1024) {
      return new Response(
        JSON.stringify({ error: "Image is too large even after compression. Please crop closer to the receipt." }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const apiKey = env.GEMINI_API_KEY;
    let parsedJson = null;
    let lastErr = "";

    if (apiKey) {
      const catalogHint = catalog.length
        ? "Known kitchen ingredient/supply catalog (match `matchedCatalogId` to one of these IDs when appropriate, otherwise null):\n" +
          catalog.map((c) => `- id="${c.id}" name="${c.name}" category="${c.category || "other"}" defaultPrice=RM${c.defaultPrice ?? 0}`).join("\n")
        : "";

      const prompt = `You are a bookkeeping OCR assistant for "Jar & Maz Homemade", a Malaysian home bakery & frozen roti canai kitchen (products: frozen plain roti canai, frozen spiced beef roti canai, almond walnut chocolate chip cookies, mini doorgift cookie jars).

TASK:
Transcribe and extract EVERY line item, price, tax, rounding, and total from this Malaysian store/supplier receipt.

IMPORTANT BUSINESS RULES:
1. Extract ALL purchased line items accurately, including non-business/personal items, so the user can review and verify every line against the receipt.
2. Set "isNeeded": true ONLY for baking/cooking ingredients, raw food supplies, or packaging/kitchen supplies needed for roti canai or cookies (e.g., butter, Golden Churn, Anchor, flour/tepung, eggs/telur, chocolate chips, Beryl's, almonds, walnuts, ghee/minyak sapi, minced beef/daging, onions, spices/rempah, sugar/gula, salt, milk/susu, cooking oil, plastic bags, jars/bekas, stickers, parchment paper).
3. Set "isNeeded": false for personal/household items NOT used for making or packing food (e.g., toothbrush, berus gigi, ubat gigi, shampoo, soap, detergent, tissues, personal snacks/drinks, clothing, stationery unrelated to orders).
4. TAX PLACEMENT CAREFUL CHECK:
   - In Malaysia, some receipts print SST/Tax BEFORE the Grand Total (added onto Subtotal: Subtotal + Tax = Grand Total -> taxMode = "added_after_subtotal").
   - Other receipts print SST/Tax AFTER the Total or inside a tax summary ("Incl. SST", "6% Included" -> sum of lineTotals ALREADY equals Grand Total -> taxMode = "included_in_items").
   - Check the math between sum(lineTotals), subtotal, taxAmount, rounding, and receiptTotal carefully!
5. For "rawText", transcribe the readable receipt text line-by-line cleanly so the user can double check every item and number.
6. Match "matchedCatalogId" if an item clearly corresponds to one of the known catalog items below, else null.

${catalogHint}

Return strictly valid JSON matching this schema:
{
  "storeName": "string",
  "receiptDate": "YYYY-MM-DD or empty string",
  "rawText": "multiline transcribed receipt text",
  "items": [
    {
      "name": "string",
      "matchedCatalogId": "string or null",
      "category": "cookies | roti | packaging | other",
      "qty": number,
      "unitPrice": number,
      "lineTotal": number,
      "isNeeded": boolean,
      "reason": "short note e.g. Cookie ingredient / Personal item - skip"
    }
  ],
  "subtotal": number,
  "taxAmount": number,
  "taxLabel": "string e.g. SST 6% or empty",
  "taxMode": "included_in_items | added_after_subtotal | none",
  "rounding": number,
  "receiptTotal": number,
  "notes": "any unclear/blurry digits or tax observation"
}`;

      const parts = [{ text: prompt }];
      if (base64Data) {
        parts.push({ inline_data: { mime_type: mimeType, data: base64Data } });
      }
      if (receiptText) {
        parts.push({ text: "Receipt text provided by user:\n" + receiptText.slice(0, 8000) });
      }

      const candidateModels = [
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.5-flash-lite",
        "gemini-1.5-flash",
      ];

      for (const model of candidateModels) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 20000);

          const res = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts }],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 2500,
                responseMimeType: "application/json",
              },
            }),
            signal: controller.signal,
          }).catch((e) => {
            lastErr = e.message || "Network error";
            return null;
          });

          clearTimeout(timeoutId);

          if (res && res.ok) {
            const data = await res.json();
            const textOut = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
            if (textOut) {
              const clean = textOut.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
              parsedJson = JSON.parse(clean);
              if (parsedJson && Array.isArray(parsedJson.items)) break;
            }
          } else if (res) {
            const errTxt = await res.text().catch(() => "");
            lastErr = `Model ${model} returned ${res.status}: ${errTxt.slice(0, 180)}`;
          }
        } catch (e) {
          lastErr = e.message || "Parse error";
        }
      }
    } else {
      lastErr = "GEMINI_API_KEY not configured";
    }

    if (parsedJson && Array.isArray(parsedJson.items)) {
      const reconciled = reconcileTaxMode(parsedJson);
      return new Response(JSON.stringify(reconciled), {
        status: 200,
        headers: CORS_HEADERS,
      });
    }

    // Deterministic fallback for pasted / OCR text if Gemini is unavailable
    if (receiptText) {
      const fb = parseReceiptTextFallback(receiptText, catalog);
      if (fb) {
        return new Response(JSON.stringify(fb), {
          status: 200,
          headers: CORS_HEADERS,
        });
      }
    }

    // Return 422 (NOT 502, so Cloudflare Pages does not strip our JSON body)
    return new Response(
      JSON.stringify({
        code: "GEMINI_UNAVAILABLE",
        error: "AI receipt scanner unavailable (" + (lastErr || "API error") + "). Falling back to browser OCR or paste text.",
        detail: lastErr,
      }),
      { status: 422, headers: CORS_HEADERS }
    );
  } catch (err) {
    console.error("Receipt extraction error:", err);
    return new Response(
      JSON.stringify({ error: "Receipt processing failed: " + (err.message || "Unknown error") }),
      { status: 422, headers: CORS_HEADERS }
    );
  }
}
