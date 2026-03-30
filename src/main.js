import Reveal from 'reveal.js'
import RevealMath from 'reveal.js/plugin/math'
import 'reveal.js/reveal.css'
import 'reveal.js/theme/white.css'
import './custom.css'

const modules = import.meta.glob('../slides/**/*.html', {
  query: '?raw',
  eager: true,
})

const container = document.querySelector('.slides')
for (const path of Object.keys(modules).sort()) {
  container.insertAdjacentHTML('beforeend', modules[path].default)
}

Reveal.initialize({
  hash: true,
  slideNumber: 'c/t',
  progress: true,
  controls: true,
  controlsTutorial: false,
  transition: 'none',
  width: 960,
  height: 700,
  margin: 0.08,
  center: true,
  plugins: [RevealMath.KaTeX],
})
