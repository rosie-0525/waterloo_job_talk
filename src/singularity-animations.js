const { PI, sin, cos, sqrt } = Math

// Orthographic view of the real resolution of x² + y² = z². At angle 0
// we see the cylinder (-v,u,z), and at π/2 the map is (zu,zv,z).
// For each (u,v) on the unit circle its ruling stays straight throughout.
function contraction(svg) {
  const radius = 125
  const tilt = 0.27
  const height = cos(tilt)
  const depth = sin(tilt)
  const inside = svg.querySelector('.interior')
  const outside = svg.querySelector('.exterior')
  const mesh = svg.querySelector('.rulings')
  const rings = svg.querySelector('.latitudes')
  const hidden = svg.querySelector('.hidden-edge')
  const back = svg.querySelector('.back-arc')
  const front = svg.querySelector('.front-arc')
  const vertex = svg.querySelector('.vertex')
  const label = svg.querySelector('.curve-label')
  const name = label.querySelector('text')

  return progress => {
    const angle = progress * PI / 2
    const a = progress === 1 ? 0 : cos(angle)
    const b = sin(angle)

    // The visible surface ends where its normal is perpendicular to
    // the viewing direction. Sample both silhouettes at equal heights.
    function edge(z, side) {
      const y = b * b * z * depth / height
      const x = sqrt(a * a + (z * b) ** 2 - y * y)
      return [side * radius * x, radius * (y * depth - z * height)]
    }
    function arc(z, large, sweep, side) {
      const r = radius * Math.hypot(a, b * z)
      return 'A' + r + ' ' + r * depth + ' 0 ' + large + ' ' + sweep + ' ' + edge(z, side)
    }
    const start = 'M' + edge(1, -1)
    let sides = ''
    for (let i = 1; i <= 64; i++) sides += 'L' + edge(1 - i / 32, 1)
    sides += arc(-1, 1, 1, -1)
    for (let i = 1; i <= 64; i++) sides += 'L' + edge(i / 32 - 1, -1)
    inside.setAttribute('d', start + arc(1, 1, 1, 1) + sides + 'Z')
    outside.setAttribute('d', start + arc(1, 0, 0, 1) + sides + 'Z')
    hidden.setAttribute('d', 'M' + edge(-1, -1) + arc(-1, 0, 1, 1))

    let latitudes = ''
    for (const z of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) {
      latitudes += 'M' + edge(z, 1) + arc(z, Number(z < 0), 1, -1)
    }
    rings.setAttribute('d', latitudes)

    let lines = ''
    for (let i = 0; i < 20; i++) {
      const theta = (i + 0.5) * PI / 10
      const u = cos(theta), v = sin(theta)
      const point = z => [
        radius * (z * b * u - a * v),
        radius * ((z * b * v + a * u) * depth - z * height),
      ]
      // Clip each straight ruling to its front-facing interval.
      const slope = b * v * height - b * b * depth
      const intercept = a * u * height
      if (intercept + Math.abs(slope) <= 0) continue
      let lo = -1, hi = 1
      if (intercept < Math.abs(slope)) {
        if (slope > 0) lo = -intercept / slope
        else hi = -intercept / slope
      }
      lines += 'M' + point(lo) + 'L' + point(hi)
    }
    mesh.setAttribute('d', lines)

    const r = radius * a
    const equator = 'M' + [-r, 0] + 'A' + r + ' ' + r * depth + ' 0 0 '
    front.setAttribute('d', r ? equator + '0 ' + [r, 0] : '')
    back.setAttribute('d', r ? equator + '1 ' + [r, 0] : '')
    vertex.setAttribute('r', Math.max(0, 7 - r))
    label.setAttribute('transform', 'translate(' + (r + 9) + ' -2)')
    name.textContent = progress === 1 ? 'singularity' : 'E'
    name.setAttribute('font-style', progress === 1 ? 'normal' : 'italic')
  }
}

// Trace the actual cubic on [-1,-t] and [t,∞). Parameterizing at the
// roots keeps the vertical tangents smooth even as the gap closes.
function degeneration(svg) {
  const curve = svg.querySelector('.cubic')
  const left = svg.querySelector('.left-root')
  const right = svg.querySelector('.right-root')
  const minusT = svg.querySelector('.left-label')
  const plusT = svg.querySelector('.right-label')
  const node = svg.querySelector('.node-label')
  const scale = 202

  return progress => {
    const t = 0.4 * (1 - progress)
    const point = x => [scale * x, scale * sqrt(Math.max(0, (1 + x) * (x * x - t * t)))]
    const oval = [], branch = []
    for (let i = 0; i <= 100; i++) {
      const s = i / 100
      oval.push(point(-1 + (1 - t) * sin(s * PI / 2) ** 2))
      branch.push(point(t + s * s))
    }
    const trace = points => {
      const top = points.map(([x, y]) => [x, -y])
      return 'M' + top.reverse().concat(points).join('L')
    }
    curve.setAttribute('d', trace(oval) + 'Z' + trace(branch))
    left.setAttribute('cx', -scale * t)
    right.setAttribute('cx', scale * t)
    minusT.setAttribute('x', -scale * t + 12)
    plusT.setAttribute('x', scale * t - 10)
    const opacity = Math.min(1, Math.max(0, (t - 0.12) * 15))
    minusT.setAttribute('opacity', opacity)
    plusT.setAttribute('opacity', opacity)
    node.setAttribute('opacity', progress === 1 ? 1 : 0)
  }
}

// Each copy needs its own paint servers, even when the original is hidden.
function copyDiagram(source, prefix) {
  const svg = source.cloneNode(true)
  for (const gradient of svg.querySelectorAll('linearGradient')) {
    const url = 'url(#' + gradient.id + ')'
    gradient.id = prefix + '-' + gradient.id
    for (const attr of ['fill', 'stroke']) {
      for (const path of svg.querySelectorAll('[' + attr + '="' + url + '"]')) {
        path.setAttribute(attr, 'url(#' + gradient.id + ')')
      }
    }
  }
  return svg
}

// Play `draw` from 0 to 1 when the fragment `cue` on `slide` is shown.
// While the final frame is showing, `cue` has the class `motion-done`.
function animate(deck, slide, cue, drawFrame) {
  function draw(progress) {
    drawFrame(progress)
    cue.classList.toggle('motion-done', progress === 1)
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function settle() {
    cancelAnimationFrame(frame)
    draw(cue.classList.contains('visible') || deck.isPrintView() ? 1 : 0)
  }
  function play() {
    if (reducedMotion.matches || !slide.classList.contains('present')) return settle()
    cancelAnimationFrame(frame)
    const start = performance.now()
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 3400))
      draw(t * t * (3 - 2 * t))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  draw(0)
  deck.on('ready', settle)
  deck.on('slidechanged', event => {
    if (event.currentSlide === slide || event.previousSlide === slide) settle()
  })
  deck.on('fragmentshown', event => {
    if (event.fragments.includes(cue)) play()
  })
  deck.on('fragmenthidden', event => {
    if (event.fragments.includes(cue)) settle()
  })
}

export function installSingularityAnimations(deck) {
  const intro = document.querySelector('.why-singularities')
  if (!intro) return
  const diagrams = { contraction, degeneration }
  const originals = {}

  for (const cue of intro.querySelectorAll('[data-motion]')) {
    const svg = cue.parentElement.querySelector('svg')
    originals[cue.dataset.motion] = svg
    // Use the final frame of the introduction's contraction on the quadric slide.
    const figure = document.querySelector('.quadric-cone')
    if (cue.dataset.motion === 'contraction' && figure) {
      const cone = copyDiagram(svg, 'quadric')
      cone.setAttribute('aria-label', 'Double cone with its singular vertex marked in red.')
      cone.setAttribute('viewBox', '45 0 345 340')
      contraction(cone)(1)
      figure.prepend(cone)
    }
    animate(deck, intro, cue, diagrams[cue.dataset.motion](svg))
  }

  // Embed copies at placeholders such as <svg data-motion-copy="contraction">,
  // keeping the placeholder's position and size. They play with their fragment.
  let count = 0
  for (const slot of document.querySelectorAll('[data-motion-copy]')) {
    const name = slot.dataset.motionCopy
    const copy = copyDiagram(originals[name], 'copy' + count++)
    for (const attr of ['x', 'y', 'width', 'height']) {
      if (slot.hasAttribute(attr)) copy.setAttribute(attr, slot.getAttribute(attr))
    }
    copy.setAttribute('class', slot.getAttribute('class') || '')
    slot.replaceWith(copy)
    const cue = copy.closest('.fragment')
    animate(deck, copy.closest('section'), cue, diagrams[name](copy))
  }
}
