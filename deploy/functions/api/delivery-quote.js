/**
 * Cloudflare Pages Function: Real-Time Instant Delivery Price Quote
 * Endpoint: POST /api/delivery-quote
 *
 * Uses Delyva Instant Quote API (`DELYVA_API_KEY` + optional `DELYVA_CUSTOMER_ID` /
 * `DELYVA_COMPANY_ID`) to fetch real-time Lalamove & GrabExpress quotes in Malaysia
 * with RM0 wallet deduction. Automatically falls back to a road-distance estimate
 * based on Klang Valley Lalamove rates when API credentials are not yet configured
 * or an upstream timeout occurs.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
};

const ORIGIN_PUTRA_HEIGHTS = {
  address1: "Jalan Putra Bahagia 8/3E, Putra Heights",
  city: "Subang Jaya",
  state: "Selangor",
  postcode: "47650",
  country: "MY",
  coord: { lat: 2.99821, lon: 101.56503 },
};

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

function roundRm(val) {
  return Math.round(Number(val) * 100) / 100;
}

function buildDistanceEstimate(km, weightKg) {
  const distKm = Math.max(1, Number(km) || 5);
  const useCar = Number(weightKg) > 10;
  // Klang Valley standard instant courier fare baseline (+25% traffic/peak buffer range)
  const base = useCar ? 9.0 : 5.0;
  const perKm = useCar ? 1.35 : 0.95;
  const rawMin = Math.max(useCar ? 10 : 6, base + Math.max(0, distKm - 2) * perKm);
  const minRm = Math.round(rawMin);
  const maxRm = Math.max(minRm + 2, Math.ceil(rawMin * 1.25));

  return {
    ok: true,
    source: "distance_estimate",
    isEstimate: true,
    vehicle: useCar ? "CAR" : "MOTORCYCLE",
    km: roundRm(distKm),
    lalamove: {
      min: minRm,
      max: maxRm,
      vehicle: useCar ? "Car" : "Motorcycle",
      label: `~RM${minRm} – RM${maxRm}`,
    },
    grab: null,
  };
}

function extractCarrierQuote(services, needle, preferCar) {
  const matches = services.filter((s) => {
    const name = `${s.serviceName || ""} ${s.name || ""} ${s.serviceCode || ""} ${s.code || ""} ${s.courierName || ""}`.toLowerCase();
    return name.includes(needle);
  });
  if (!matches.length) return null;

  // Prefer car if requested and available, otherwise pick lowest motorcycle/instant price
  const sorted = [...matches].sort((a, b) => {
    const aCar = /car|sedan|mpv/i.test(`${a.serviceName || ""} ${a.name || ""} ${a.vehicleType || ""}`);
    const bCar = /car|sedan|mpv/i.test(`${b.serviceName || ""} ${b.name || ""} ${b.vehicleType || ""}`);
    if (preferCar && aCar !== bCar) return aCar ? -1 : 1;
    if (!preferCar && aCar !== bCar) return aCar ? 1 : -1;
    const pa = Number(a.price?.amount ?? a.totalPrice ?? a.price ?? 9999);
    const pb = Number(b.price?.amount ?? b.totalPrice ?? b.price ?? 9999);
    return pa - pb;
  });

  const best = sorted[0];
  const amount = Number(best.price?.amount ?? best.totalPrice ?? best.amount ?? best.price);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const minRm = roundRm(amount);
  const maxRm = roundRm(Math.max(minRm + 1.5, Math.ceil(minRm * 1.1)));
  const nameStr = `${best.serviceName || best.name || ""} ${best.vehicleType || ""}`;
  return {
    min: minRm,
    max: maxRm,
    exact: minRm,
    vehicle: /car|sedan|mpv/i.test(nameStr) ? "Car" : "Motorcycle",
    serviceName: best.serviceName || best.name || needle,
    serviceCode: best.serviceCode || best.code || "",
    label: `RM${minRm.toFixed(0)} – RM${maxRm.toFixed(0)}`,
  };
}

async function fetchDelyvaQuotes(env, body) {
  const payload = {
    origin: ORIGIN_PUTRA_HEIGHTS,
    destination: {
      address1: String(body.address || "Kuala Lumpur").slice(0, 240),
      city: String(body.city || "Kuala Lumpur").slice(0, 80),
      state: String(body.state || "Selangor").slice(0, 80),
      postcode: String(body.postcode || "").replace(/\D/g, "").slice(0, 5) || undefined,
      country: "MY",
      ...(Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng))
        ? { coord: { lat: Number(body.lat), lon: Number(body.lng) } }
        : {}),
    },
    weight: {
      unit: "kg",
      value: Math.max(0.5, Number(body.weightKg) || 1.5),
    },
    itemType: "PARCEL",
  };
  if (env.DELYVA_CUSTOMER_ID) {
    const cid = Number(env.DELYVA_CUSTOMER_ID);
    payload.customerId = Number.isFinite(cid) && cid > 0 ? cid : env.DELYVA_CUSTOMER_ID;
  }
  if (env.DELYVA_COMPANY_ID) {
    payload.companyId = env.DELYVA_COMPANY_ID;
  }

  const res = await fetch("https://api.delyva.app/v1.0/service/instantQuote", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Delyvax-Access-Token": env.DELYVA_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Delyva HTTP ${res.status}`);
  }
  const data = await res.json();
  const services =
    (Array.isArray(data?.data?.services) && data.data.services) ||
    (Array.isArray(data?.services) && data.services) ||
    (Array.isArray(data?.data) && data.data) ||
    (Array.isArray(data) && data) ||
    [];

  if (!services.length) {
    throw new Error("No Delyva services returned");
  }

  const preferCar = Number(body.weightKg) > 10;
  const lalamove = extractCarrierQuote(services, "lalamove", preferCar);
  const grab = extractCarrierQuote(services, "grab", preferCar);
  if (!lalamove && !grab) {
    throw new Error("No instant Lalamove/Grab quote in Delyva response");
  }

  return {
    ok: true,
    source: "delyva",
    isEstimate: false,
    vehicle: preferCar ? "CAR" : "MOTORCYCLE",
    km: roundRm(body.km || 0),
    lalamove,
    grab,
  };
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const km = Number(body.km) || 0;
    const weightKg = Number(body.weightKg) || 1.5;

    if (env.DELYVA_API_KEY) {
      try {
        const live = await fetchDelyvaQuotes(env, body);
        return new Response(JSON.stringify(live), { status: 200, headers: CORS_HEADERS });
      } catch (err) {
        // Fall back smoothly to road-distance estimate so storefront checkout never breaks
        const fb = buildDistanceEstimate(km, weightKg);
        fb.fallbackReason = err.message || "delyva_unavailable";
        return new Response(JSON.stringify(fb), { status: 200, headers: CORS_HEADERS });
      }
    }

    const est = buildDistanceEstimate(km, weightKg);
    return new Response(JSON.stringify(est), { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err.message || "Invalid quote request" }),
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
