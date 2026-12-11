const COOKIE_NAME = "scheljuist_session";
const SESSION_SECONDS = 14 * 24 * 60 * 60;
export const config = { path: ["/", "/*"], rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] } };
const encoder = new TextEncoder();

function secret(name) { try { return Netlify.env.get(name) || ""; } catch { return ""; } }
function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}
function fromB64url(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
async function hmac(message, keyText) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(keyText), {name:"HMAC", hash:"SHA-256"}, false, ["sign", "verify"]);
  return {key, signature: await crypto.subtle.sign("HMAC", key, encoder.encode(message))};
}
async function sessionCookie(expiry, secretValue) {
  const payload = "v1:" + expiry;
  const signed = await hmac(payload, secretValue);
  return payload + "." + b64url(new Uint8Array(signed.signature));
}
async function validSession(request, secretValue) {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookie = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(COOKIE_NAME + "="));
  if (!cookie) return false;
  const value = cookie.slice(COOKIE_NAME.length + 1);
  const separator = value.lastIndexOf(".");
  if (separator < 0) return false;
  const payload = value.slice(0, separator);
  const signatureText = value.slice(separator + 1);
  const match = /^v1:(\d{10,})$/.exec(payload);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  try {
    const key = await crypto.subtle.importKey("raw", encoder.encode(secretValue), {name:"HMAC", hash:"SHA-256"}, false, ["verify"]);
    return await crypto.subtle.verify("HMAC", key, fromB64url(signatureText), encoder.encode(payload));
  } catch { return false; }
}
function htmlPage(showError = false) {
  const note = showError ? '<p class="error" role="alert">Gebruikersnaam of wachtwoord klopt niet.</p>' : "";
  return "<!doctype html><html lang=\"nl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#082751\"><title>Inloggen · Scheljuist Media Inc</title>" +
  "<style>:root{font:16px/1.5 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;color:#14243a;background:#f2f5f9}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px}.card{width:min(100%,420px);background:#fff;border:1px solid #dfe6ef;border-radius:20px;padding:32px;box-shadow:0 16px 48px #102e5014}.brand{display:flex;align-items:center;gap:12px;margin-bottom:28px}.mark{width:44px;height:44px;border-radius:14px;background:#0756e8;color:white;display:grid;place-items:center;font-weight:800;font-size:23px}.brand strong{display:block;color:#071f44;font-size:19px;line-height:1.15}.brand span{color:#1688d8;font-size:14px;font-weight:650}.eyebrow{margin:0 0 3px;color:#0c4dd9;font-size:12px;font-weight:750;letter-spacing:.1em;text-transform:uppercase}h1{margin:0 0 7px;font-size:25px;line-height:1.2;color:#102b50}.help{margin:0 0 22px;color:#637184;font-size:14px}label{display:block;margin:14px 0 6px;font-size:13px;font-weight:700}input{width:100%;height:48px;border:1px solid #cbd6e3;border-radius:10px;padding:0 13px;font:inherit}input:focus{outline:3px solid #1d69e52b;border-color:#1d69e5}button{width:100%;height:48px;margin-top:22px;border:0;border-radius:10px;background:#0756e8;color:#fff;font:inherit;font-weight:750;cursor:pointer}button:hover{background:#0646bf}.error{margin:0 0 12px;padding:10px 12px;border-radius:9px;background:#fff0ee;color:#96392e;font-size:14px}.footer{margin:19px 0 0;color:#7a8796;text-align:center;font-size:12px}</style></head>" +
  "<body><main class=\"card\"><div class=\"brand\"><div class=\"mark\" aria-hidden=\"true\">S</div><div><strong>Scheljuist</strong><span>Media Inc</span></div></div><p class=\"eyebrow\">Persoonlijk nieuws</p><h1>Log in om verder te gaan</h1><p class=\"help\">Deze website is alleen toegankelijk met jouw inloggegevens.</p>" + note +
  "<form method=\"post\" action=\"/__auth/login\"><label for=\"username\">Gebruikersnaam</label><input id=\"username\" name=\"username\" autocomplete=\"username\" required autofocus><label for=\"password\">Wachtwoord</label><input id=\"password\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required><button type=\"submit\">Inloggen</button></form><p class=\"footer\">Scheljuist Media Inc</p></main></body></html>";
}
function response(body, status = 200, headers = {}) {
  const resultHeaders = new Headers(headers);
  resultHeaders.set("cache-control", "no-store, private");
  resultHeaders.set("x-content-type-options", "nosniff");
  resultHeaders.set("referrer-policy", "no-referrer");
  resultHeaders.set("content-security-policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  return new Response(body, {status, headers:resultHeaders});
}
function redirect(location, cookie = "") {
  const headers = new Headers({location, "cache-control":"no-store, private"});
  if (cookie) headers.append("set-cookie", cookie);
  return new Response(null, {status:303, headers});
}
async function login(request, configuredUser, configuredPassword, sessionSecret) {
  if (request.method !== "POST") return response("Method not allowed", 405, {allow:"POST"});
  if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return response("Ongeldige aanvraag.", 403, {"content-type":"text/plain; charset=utf-8"});
  let form;
  try {
    const length = Number(request.headers.get("content-length") || "0");
    if (length > 4096) return response("Aanvraag te groot.", 413, {"content-type":"text/plain; charset=utf-8"});
    form = new URLSearchParams(await request.text());
  } catch { return response("Ongeldige aanvraag.", 400, {"content-type":"text/plain; charset=utf-8"}); }
  const suppliedUser = form.get("username") || "";
  const suppliedPassword = form.get("password") || "";
  let passwordMatches = false;
  try {
    const expected = await hmac(configuredPassword, sessionSecret);
    passwordMatches = await crypto.subtle.verify("HMAC", expected.key, expected.signature, encoder.encode(suppliedPassword));
  } catch {}
  if (suppliedUser !== configuredUser || !passwordMatches) return response(htmlPage(true), 401, {"content-type":"text/html; charset=utf-8"});
  const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = await sessionCookie(expiry, sessionSecret);
  const cookie = COOKIE_NAME + "=" + value + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Lax";
  return redirect("/", cookie);
}
function configError() {
  const body = "<!doctype html><html lang=\"nl\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>Login nog niet ingesteld</title><body style=\"font:16px system-ui;max-width:38rem;margin:12vh auto;padding:1.5rem;color:#17304e\"><h1>De login is nog niet ingesteld</h1><p>De eigenaar moet de drie geheime logininstellingen toevoegen in Netlify. De website blijft gesloten tot dat gebeurd is.</p></body></html>";
  return response(body, 503, {"content-type":"text/html; charset=utf-8"});
}
export default async function auth(request, context) {
  const configuredUser = secret("SITE_LOGIN_USERNAME");
  const configuredPassword = secret("SITE_LOGIN_PASSWORD");
  const sessionSecret = secret("SITE_LOGIN_SECRET");
  if (!configuredUser || !configuredPassword || sessionSecret.length < 32) return configError();
  const url = new URL(request.url);
  if (url.pathname === "/__auth/login") return login(request, configuredUser, configuredPassword, sessionSecret);
  if (url.pathname === "/__auth/logout") {
    const cookie = COOKIE_NAME + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax";
    return redirect("/login", cookie);
  }
  const authenticated = await validSession(request, sessionSecret);
  if (url.pathname === "/login") {
    if (authenticated) return redirect("/");
    return response(htmlPage(url.searchParams.get("error") === "1"), 200, {"content-type":"text/html; charset=utf-8"});
  }
  if (!authenticated) {
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/.netlify/")) return response(JSON.stringify({error:"Log in om deze functie te gebruiken."}), 401, {"content-type":"application/json; charset=utf-8"});
    return redirect("/login");
  }
  const upstream = await context.next();
  const headers = new Headers(upstream.headers);
  headers.set("cache-control", "no-store, private");
  headers.set("x-content-type-options", "nosniff");
  const type = headers.get("content-type") || "";
  if (type.includes("text/html") && request.method !== "HEAD") {
    let html = await upstream.text();
    const logout = '<script>(()=>{const h=document.querySelector(".masthead");if(!h)return;const a=document.createElement("a");a.href="/__auth/logout";a.textContent="Afmelden";a.setAttribute("aria-label","Afmelden");a.style.cssText="align-self:center;margin-left:12px;padding:7px 10px;border:1px solid #647b9b;border-radius:9px;color:#fff;text-decoration:none;font:600 13px system-ui";h.appendChild(a)})();</script>';
    html = html.replace("</body>", logout + "</body>");
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.delete("etag");
    return new Response(html, {status:upstream.status, statusText:upstream.statusText, headers});
  }
  return new Response(upstream.body, {status:upstream.status, statusText:upstream.statusText, headers});
}
