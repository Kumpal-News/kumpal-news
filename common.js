firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate = d => d?.toDate ? d.toDate().toLocaleDateString("en-IN") : "";
function youtubeId(url) {
  try {
    const u = new URL(url);
    const id = u.hostname === "youtu.be" ? u.pathname.slice(1)
      : /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get("v") : null;
    return /^[\w-]{11}$/.test(id || "") ? id : null;
  } catch { return null; }
}
const safeImage = u => /^https?:\/\//i.test(u || "") ? u : "kumple-news.png";
function card(id, b) {
  const vid = youtubeId(b.youtube);
  const img = vid ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg` : safeImage(b.imageUrl);
  const link = `view-post.html?id=${encodeURIComponent(id)}`;
  const tags = (b.tags || []).map(t => `<span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">${esc(t)}</span>`).join("");
  return `<article class="bg-white shadow-md rounded-lg overflow-hidden">
    <a href="${link}"><img src="${esc(img)}" alt="${esc(b.title)}" loading="lazy" class="w-full h-48 object-cover"></a>
    <div class="p-4">
      ${b.pick ? `<span class="text-xs font-bold text-indigo-700">Editor's Pick</span>` : ""}
      <h3 class="text-xl font-bold mb-2 text-gray-800">${esc(b.title)}</h3>
      <p class="text-sm text-gray-500 mb-2">By ${esc(b.author || "Unknown")} • ${fmtDate(b.date)}</p>
      <p class="text-gray-700 mb-3">${esc((b.content || "").slice(0, 110))}...</p>
      <div class="flex flex-wrap gap-2 mb-3">${tags}</div>
      <a href="${link}" class="text-indigo-600 hover:underline">${vid ? "▶️ Watch Video" : "Read More"}</a>
    </div></article>`;
}
const DEFAULT_CATS = "राजस्थान:Rajasthan,क्राइम:Crime,वीडियो:Video,भारत:India,बॉलीवुड:Bollywood,राजनीति:Politics,खेल:Sports,लाइफस्टाइल:Lifestyle,Tech:Tech"
  .split(",").map(x => { const [hi, en] = x.split(":"); return { id: hi, hi, en }; });
