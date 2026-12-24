// Runs before first paint, so the finished page never flashes ahead of the opening.
(function () {
  var root = document.documentElement
  var seen = false
  try { seen = !!sessionStorage.getItem('crewSeen') } catch (e) {}
  if (seen || location.href.indexOf('#') > -1 || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  root.classList.add('opening')
  // startOpening clears this; if the main code is late, the finished page stays.
  window.openingTimer = setTimeout(function () { root.classList.remove('opening') }, 2000)
})()
