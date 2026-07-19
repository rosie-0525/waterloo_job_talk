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

// Echo the title page's node & cusp curves, fainter, behind each outline
// slide. Injected here rather than repeated in the four toc html files;
// gradient ids get a per-slide suffix because all sections share one
// document and url(#…) references resolve document-wide.
const tocDecor = n => `
  <div class="title-decor" aria-hidden="true">
    <svg viewBox="0 0 960 700">
      <defs>
        <linearGradient id="toc-node-stroke-${n}" gradientUnits="userSpaceOnUse" x1="0" y1="-343" x2="0" y2="343">
          <stop offset="0%" stop-color="#a51c30" stop-opacity="0" />
          <stop offset="32%" stop-color="#a51c30" stop-opacity="1" />
          <stop offset="68%" stop-color="#a51c30" stop-opacity="1" />
          <stop offset="100%" stop-color="#a51c30" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- Drawing shifted +350px: the svg box hangs above the slide midline
           (see .title-decor) so the picture must be drawn one half-height
           lower to land on the slide. -->
      <g transform="translate(0 350)">

        <!-- The title page's node reflected about the vertical center
             line, landing bottom-right, clear of the outline text. The
             gradient references the path's local user space, so it
             mirrors along with the curve. -->
        <g transform="translate(960 0) scale(-1 1)">
          <g transform="translate(170 560) rotate(170)" opacity="0.07">
            <path
              fill="none"
              stroke="url(#toc-node-stroke-${n})"
              stroke-width="2.5"
              d="M 309.4 -342.9 C 265.6 -278.1, 225.0 -223.6, 187.5 -178.1 C 150.0 -132.6, 115.6 -96.0, 84.4 -66.8 C 53.1 -37.6, 25.0 -15.8, 0.0 0.0 C -25.0 15.8, -46.9 25.7, -65.6 31.2 C -84.4 36.6, -100.0 37.6, -112.5 35.6 C -125.0 33.6, -134.4 28.7, -140.6 22.3 C -146.9 15.8, -150.0 7.9, -150.0 0.0 C -150.0 -7.9, -146.9 -15.8, -140.6 -22.3 C -134.4 -28.7, -125.0 -33.6, -112.5 -35.6 C -100.0 -37.6, -84.4 -36.6, -65.6 -31.2 C -46.9 -25.7, -25.0 -15.8, 0.0 0.0 C 25.0 15.8, 53.1 37.6, 84.4 66.8 C 115.6 96.0, 150.0 132.6, 187.5 178.1 C 225.0 223.6, 265.6 278.1, 309.4 342.9" />
          </g>
          <circle cx="170" cy="560" r="3.5" fill="#a51c30" opacity="0.25" />
        </g>

      </g>
    </svg>
  </div>`
document.querySelectorAll('section.toc-slide').forEach((slide, i) => {
  slide.insertAdjacentHTML('afterbegin', tocDecor(i))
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
