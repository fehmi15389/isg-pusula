// PDF önizleme kitaplığı dışarıdan değil bu siteden yüklenir.
window.dartPdfJsBaseUrl = new URL('pdfjs/', document.baseURI).href;

window.addEventListener('flutter-first-frame', function () {
  document.getElementById('yukleniyor')?.remove();
});
