// Sayfanın internetsiz açılması için yayımlanan sürümün tam bir kopyasını
// saklar. İnternet varken dosyalar her zaman ağdan gelir; kopya yalnız ağ
// yokken kullanılır. Kayıtlar ve belgeler burada değil, IndexedDB'dedir.
'use strict';

// araclar/web_derle.sh doldurur.
const SURUM = '2.14.0+36';
const DOSYALAR = ["acilis.js", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/assets/fonts/NotoSans-Bold.ttf", "assets/assets/fonts/NotoSans-Regular.ttf", "assets/assets/logo.png", "assets/assets/veri/adresler.json", "assets/assets/veri/calisan_sablonu.xlsx", "assets/assets/veri/claude_proje_talimati.txt", "assets/assets/veri/firma_sablonu.xlsx", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js", "assets/packages/flutter_map/lib/assets/flutter_map_logo.png", "assets/packages/flutter_map/lib/assets/fonts/icons/AttributionLayerInfoIcons.ttf", "assets/packages/material_ui/shaders/ink_sparkle.frag", "assets/shaders/ink_sparkle.frag", "assets/shaders/stretch_effect.frag", "canvaskit/canvaskit.js", "canvaskit/canvaskit.wasm", "canvaskit/chromium/canvaskit.js", "canvaskit/chromium/canvaskit.wasm", "favicon.png", "flutter.js", "flutter_bootstrap.js", "icons/Icon-192.png", "icons/Icon-512.png", "icons/Icon-maskable-192.png", "icons/Icon-maskable-512.png", "index.html", "main.dart.js", "manifest-android.json", "manifest.json", "pdfjs/pdf.min.mjs", "pdfjs/pdf.worker.min.mjs", "sqflite_sw.js", "sqlite3.wasm", "version.json"];

const ONEK = 'isg-pusula-';
const KOPYA = ONEK + SURUM;
const KOK = new URL('./', self.location).href;
// Chrome küçük çizim motorunu, diğer tarayıcılar tamını yükler (acilis.js).
const CHROME = self.location.search === '?motor=chromium';

self.addEventListener('install', (o) => o.waitUntil((async () => {
  const l = DOSYALAR.filter((d) => !d.startsWith('canvaskit/') ||
    d.startsWith('canvaskit/chromium/') === CHROME);
  const k = await caches.open(KOPYA);
  try {
    await k.addAll(l.map((d) => new Request(KOK + d, { cache: 'no-cache' })));
    // Yayın sürerken eski ve yeni dosyalar karışmasın.
    const v = await (await k.match(KOK + 'version.json')).json();
    if (v.version + '+' + v.build_number !== SURUM) throw new Error('Sürüm değişti');
  } catch (e) {
    await caches.delete(KOPYA);
    throw e;
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', (o) => o.waitUntil((async () => {
  for (const ad of await caches.keys()) {
    if (ad.startsWith(ONEK) && ad !== KOPYA) await caches.delete(ad);
  }
  await self.clients.claim();
})()));

// Kopyadan açılmış sayfalar: kalan dosyaları da kopyadan alır.
const kopyadan = new Set();

self.addEventListener('fetch', (o) => {
  const u = new URL(o.request.url);
  if (o.request.method !== 'GET' || !u.href.startsWith(KOK)) return;
  o.respondWith(yanit(o, u));
});

async function yanit(o, u) {
  const k = await caches.open(KOPYA);
  const sayfa = o.request.mode === 'navigate';
  const kopya = () => sayfa
    ? k.match(KOK + 'index.html')
    : k.match(u.origin + u.pathname);
  if (kopyadan.has(o.clientId)) {
    const y = await kopya();
    if (y) return y;
  }
  // Saklananın güncelliği her seferinde sorulur; değişmediyse yeniden inmez.
  const ag = fetch(new Request(o.request, { cache: 'no-cache' }));
  try {
    if (!sayfa) return await ag;
    // Bağlantı var görünüp yanıt gelmiyorsa (zayıf sinyal) bekletme.
    return await Promise.race([ag, new Promise((_, r) => setTimeout(r, 6000))]);
  } catch (e) {
    const y = await kopya();
    if (!y) return ag;
    ag.catch(() => {});
    if (sayfa) kopyadan.add(o.resultingClientId);
    return y;
  }
}
