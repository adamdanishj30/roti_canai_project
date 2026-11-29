/**
 * Cloudflare Pages Function: Publish Updated Storefront Pictures & Media Config
 * Endpoint: POST /api/publish-media
 * Verifies the caller's Firebase Google ID token against Firebase Auth and, when
 * ALLOWED_ADMIN_EMAILS + GITHUB_TOKEN are configured in Cloudflare env, creates
 * a single atomic commit on GitHub to publish new images + media_config.json.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json; charset=utf-8",
};

const GITHUB_OWNER = "adamdanishj30";
const GITHUB_REPO = "roti_canai_project";
const GITHUB_BRANCH = "main";

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

async function verifyFirebaseGoogleUser(idToken, firebaseWebApiKey) {
  if (!idToken || !firebaseWebApiKey) return null;
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  }).catch(() => null);
  if (!res || !res.ok) return null;
  const data = await res.json().catch(() => null);
  const user = data && Array.isArray(data.users) ? data.users[0] : null;
  if (!user || !user.email || !user.emailVerified) return null;
  const hasGoogle = (user.providerUserInfo || []).some((p) => p.providerId === "google.com");
  if (!hasGoogle) return null;
  return user.email.toLowerCase();
}

async function ghApi(path, token, method = "GET", body = null) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "JarMaz-Media-Publisher",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await res.text();
  let json = {};
  try {
    json = JSON.parse(txt);
  } catch (e) {}
  if (!res.ok) {
    throw new Error(json.message || `GitHub HTTP ${res.status}`);
  }
  return json;
}

export async function onRequestPost({ request, env }) {
  try {
    const authHdr = request.headers.get("Authorization") || "";
    const idToken = authHdr.replace(/^Bearer\s+/i, "").trim();
    const body = await request.json().catch(() => ({}));
    const token = idToken || String(body.idToken || "").trim();

    if (!token) {
      return new Response(JSON.stringify({ error: "Missing authentication token." }), {
        status: 401,
        headers: CORS_HEADERS,
      });
    }

    const firebaseKey = env.FIREBASE_WEB_API_KEY || body.firebaseApiKey || "";
    const email = await verifyFirebaseGoogleUser(token, firebaseKey);
    if (!email) {
      return new Response(JSON.stringify({ error: "Invalid or unverified Google session. Please sign in again." }), {
        status: 401,
        headers: CORS_HEADERS,
      });
    }

    const ghToken = env.GITHUB_TOKEN || "";
    const allowEnv = String(env.ALLOWED_ADMIN_EMAILS || "").trim();
    if (!ghToken || !allowEnv) {
      return new Response(
        JSON.stringify({
          needsToken: true,
          error: "Server publish token is not configured in Cloudflare environment variables. You can publish directly using your GitHub Personal Access Token.",
        }),
        { status: 422, headers: CORS_HEADERS }
      );
    }

    const allowed = allowEnv
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (!allowed.includes(email)) {
      return new Response(JSON.stringify({ error: `${email} is not authorized to publish site media.` }), {
        status: 403,
        headers: CORS_HEADERS,
      });
    }

    const config = body.config;
    const uploads = Array.isArray(body.uploads) ? body.uploads : [];
    if (!config || typeof config !== "object") {
      return new Response(JSON.stringify({ error: "Missing media_config payload." }), {
        status: 400,
        headers: CORS_HEADERS,
      });
    }

    // 1. Get HEAD ref & tree
    const refData = await ghApi(`/git/ref/heads/${GITHUB_BRANCH}`, ghToken);
    const headSha = refData.object.sha;
    const commitData = await ghApi(`/git/commits/${headSha}`, ghToken);
    const baseTreeSha = commitData.tree.sha;

    // 2. Create blobs for uploaded images + media_config.json
    const treeEntries = [];
    for (const u of uploads) {
      const safePath = String(u.path || "").replace(/^\/+/, "");
      if (!/^assets\/media\/[a-zA-Z0-9._-]+$/.test(safePath)) {
        throw new Error("Invalid upload path: " + safePath);
      }
      const b64 = String(u.base64 || "").replace(/^data:[^;]+;base64,/, "");
      const blob = await ghApi("/git/blobs", ghToken, "POST", {
        content: b64,
        encoding: "base64",
      });
      treeEntries.push({ path: safePath, mode: "100644", type: "blob", sha: blob.sha });
    }

    const cfgBlob = await ghApi("/git/blobs", ghToken, "POST", {
      content: JSON.stringify(config, null, 2) + "\n",
      encoding: "utf-8",
    });
    treeEntries.push({ path: "media_config.json", mode: "100644", type: "blob", sha: cfgBlob.sha });

    // 3. Create tree, commit, and fast-forward main
    const newTree = await ghApi("/git/trees", ghToken, "POST", {
      base_tree: baseTreeSha,
      tree: treeEntries,
    });
    const newCommit = await ghApi("/git/commits", ghToken, "POST", {
      message: `Update storefront photos via /edit (${email})`,
      tree: newTree.sha,
      parents: [headSha],
    });
    await ghApi(`/git/refs/heads/${GITHUB_BRANCH}`, ghToken, "PATCH", {
      sha: newCommit.sha,
    });

    return new Response(
      JSON.stringify({ ok: true, commitSha: newCommit.sha, filesUpdated: treeEntries.length }),
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    console.error("Publish media error:", err);
    return new Response(JSON.stringify({ error: err.message || "Failed to publish media." }), {
      status: 422,
      headers: CORS_HEADERS,
    });
  }
}
