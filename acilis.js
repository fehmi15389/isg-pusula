// PDF önizleme kitaplığı dışarıdan değil bu siteden yüklenir.
window.dartPdfJsBaseUrl = new URL('pdfjs/', document.baseURI).href;

window.addEventListener('flutter-first-frame', function () {
  document.getElementById('yukleniyor')?.remove();
});

if (/Android/.test(navigator.userAgent)) {
  // Android'de ana ekrana uygulama olarak yüklenir. iPhone'da ana ekrana
  // eklenen uygulamanın deposu Safari'den ayrıdır ve Microsoft girişi oradan
  // dönemeyebilir; onun için asıl manifest "browser" kalır.
  document.querySelector('link[rel="manifest"]').href = 'manifest-android.json';

  // Yazı kutusunun simgesine ya da kenarına dokununca tarayıcı odağı kutudan
  // alıp geri veriyor, klavye ilk dokunuşta açılmıyordu. Odağı uygulama yönetir.
  window.addEventListener('mousedown', function (e) {
    var a = document.activeElement;
    if (a && a !== e.target && a.classList.contains('flt-text-editing')) {
      e.preventDefault();
    }
  }, true);
}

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
