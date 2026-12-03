(function (d) {
  d.classList.add('js');
  var roomy = Math.min(innerWidth, innerHeight) >= 600 && innerWidth >= 768;
  if (roomy && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('hero-live');
})(document.documentElement);
