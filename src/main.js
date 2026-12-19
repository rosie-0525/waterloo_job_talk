import Reveal from 'reveal.js'
import RevealMath from 'reveal.js/plugin/math'
import { installSingularityAnimations } from './singularity-animations.js'
import { installIffArrows } from './iff-arrow.js'
import 'reveal.js/reveal.css'
import 'reveal.js/theme/white.css'
import './custom.css'

const modules = import.meta.glob('../slides/**/*.html', {
  query: '?raw',
  eager: true,
})

const container = document.querySelector('.slides')
for (const path of Object.keys(modules).sort()) {
  let html = modules[path].default
  // A file containing only `<!-- repeat: <path under slides/> -->` shows that
  // slide again at this position, so a recap never drifts from the original.
  const repeat = html.trim().match(/^<!--\s*repeat:\s*(\S+)\s*-->$/)
  if (repeat) {
    const source = modules[`../slides/${repeat[1]}`]
    if (!source) {
      console.warn(`${path}: repeat target slides/${repeat[1]} not found`)
      continue
    }
    html = source.default
  }
  // Slides refer to files in public/ as `/name.png`. Raw-imported HTML is not
  // rewritten by Vite, so prefix the base here or those paths break when the
  // site is served from a subpath (GitHub Pages).
  html = html.replace(/(\s(?:src|href)=["'])\/(?!\/)/g, `$1${import.meta.env.BASE_URL}`)
  container.insertAdjacentHTML('beforeend', html)
}

installIffArrows(container)

// Turn .sage-cell containers (injected above) into live SageMathCell
// widgets. embedded_sagecell.js is loaded synchronously in index.html,
// so the global is available by the time this module runs.
if (window.sagecell) {
  window.sagecell.makeSagecell({
    inputLocation: '.sage-cell',
    languages: ['sage'],
    evalButtonText: 'Calculate',
  })
}

// The owl's roadmap opens the talk and returns before parts II, III and IV.
// The opening builds up one part per key press; each return shows every
// part at once while the owl moves on to the next (custom.css, data-leg).
document.querySelectorAll('.roadmap-trail').forEach((slide, leg) => {
  slide.dataset.leg = leg
  if (leg > 0) {
    slide.querySelectorAll('.fragment').forEach(el => el.classList.remove('fragment'))
  }
})

Reveal.initialize({
  hash: true,
  slideNumber: 'c/t',
  progress: true,
  controls: true,
  controlsTutorial: false,
  transition: 'slide',
  transitionSpeed: 'default',
  width: 960,
  height: 700,
  margin: 0.08,
  center: true,
  plugins: [RevealMath.KaTeX],
})

installSingularityAnimations(Reveal)

// Global event listener for the Du Bois invariant table
let steenbrinkActive = false;
let lciIsolatedActive = false;
let lciDim1Active = false;
let extraVanishingActive = false;

function updateTable() {
  const mInput = document.getElementById('m-db-input');
  const tInput = document.getElementById('t-reg-input');
  if (!mInput || !tInput) return;
  
  const m = parseInt(mInput.value);
  const t = parseInt(tInput.value);

  for (let q = 1; q <= 6; q++) {
    for (let p = 0; p <= 6; p++) {
      const cell = document.getElementById(`cell-${p}-${q}`);
      if (!cell) continue;
      
      let isDbZero = p <= m;
      if (extraVanishingActive && p === m + 1 && q === 5 - m) {
        isDbZero = true;
      }
      
      const isRegZero = (q - p) >= -t;
      const isSteenbrinkZero = steenbrinkActive && (p + q > 6);
      const isLciZero = lciIsolatedActive && (p + q < 5);
      const isLciDim1Zero = lciDim1Active && (p + q < 4);
      
      const mathContent = cell.querySelector('.math-content');
      const zeroContent = cell.querySelector('.zero-content');

      if (isSteenbrinkZero || isLciZero || isLciDim1Zero) {
        cell.style.backgroundColor = 'rgba(100, 100, 100, 0.5)'; // Gray
        if (mathContent) mathContent.style.display = 'none';
        if (zeroContent) zeroContent.style.display = 'inline';
      } else if (isDbZero && isRegZero) {
        cell.style.backgroundColor = 'rgba(150, 50, 150, 0.5)'; // Overlap
        if (mathContent) mathContent.style.display = 'none';
        if (zeroContent) zeroContent.style.display = 'inline';
      } else if (isDbZero) {
        cell.style.backgroundColor = 'rgba(50, 150, 250, 0.5)'; // DB highlight
        if (mathContent) mathContent.style.display = 'none';
        if (zeroContent) zeroContent.style.display = 'inline';
      } else if (isRegZero) {
        cell.style.backgroundColor = 'rgba(250, 150, 50, 0.5)'; // Reg highlight
        if (mathContent) mathContent.style.display = 'none';
        if (zeroContent) zeroContent.style.display = 'inline';
      } else {
        cell.style.backgroundColor = 'transparent';
        if (mathContent) mathContent.style.display = 'inline';
        if (zeroContent) zeroContent.style.display = 'none';
      }
    }
  }
}

document.addEventListener('input', function(e) {
  if (e.target && (e.target.id === 'm-db-input' || e.target.id === 't-reg-input')) {
    updateTable();
  }
});

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'steenbrink-btn') {
    steenbrinkActive = !steenbrinkActive;
    e.target.style.backgroundColor = steenbrinkActive ? '#ddd' : '';
    updateTable();
  } else if (e.target && e.target.id === 'lci-isolated-btn') {
    lciIsolatedActive = !lciIsolatedActive;
    e.target.style.backgroundColor = lciIsolatedActive ? '#ddd' : '';
    updateTable();
  } else if (e.target && e.target.id === 'lci-dim1-btn') {
    lciDim1Active = !lciDim1Active;
    e.target.style.backgroundColor = lciDim1Active ? '#ddd' : '';
    updateTable();
  } else if (e.target && e.target.id === 'extra-vanishing-btn') {
    extraVanishingActive = !extraVanishingActive;
    e.target.style.backgroundColor = extraVanishingActive ? '#ddd' : '';
    updateTable();
  }
});

Reveal.on('ready', event => {
  setTimeout(() => {
    const tInput = document.getElementById('t-reg-input');
    if (tInput) {
      tInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, 500);
});
