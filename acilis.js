// PDF önizleme kitaplığı dışarıdan değil bu siteden yüklenir.
window.dartPdfJsBaseUrl = new URL('pdfjs/', document.baseURI).href;

window.addEventListener('flutter-first-frame', function () {
  document.getElementById('yukleniyor')?.remove();
});

// Sayfa internet yokken de açılsın. Yüklemeyi yavaşlatmamak için ilk çizimden
// sonra kaydedilir.
if ('serviceWorker' in navigator) {
  window.addEventListener('flutter-first-frame', function () {
    // Hangi çizim motoru yüklendiyse yalnız o saklanır.
    var chrome = performance.getEntriesByType('resource').some(function (k) {
      return k.name.indexOf('/canvaskit/chromium/') > 0;
    });
    navigator.serviceWorker
      .register('cevrimdisi.js' + (chrome ? '?motor=chromium' : ''), { updateViaCache: 'none' })
      .catch(function (e) { console.info('Çevrimdışı kopya hazırlanamadı', e); });
  });
}

// İzin verilmeyen bir adrese bağlanılırsa adı saklanır: OneDrive yeni bir
// adres kullanmaya başlarsa hata yazısında görünür.
document.addEventListener('securitypolicyviolation', function (e) {
  if (e.effectiveDirective === 'connect-src') window.isgEngellenen = e.blockedURI;
});
