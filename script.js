// Small touches only: the phone menu, the screen arrows, and fade-in on scroll.

// Phone menu.
const burger = document.getElementById('burger');
const links = document.getElementById('links');
burger.addEventListener('click', () => {
  const isOpen = links.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(isOpen));
});
links.addEventListener('click', (event) => {
  if (event.target.tagName === 'A') {
    links.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
});

// App screens: the arrows move the row by about two phones.
const strip = document.getElementById('strip');
document.querySelectorAll('.arrows button').forEach((button) => {
  button.addEventListener('click', () => {
    const step = Number(button.dataset.dir) * 520;
    strip.scrollBy({ left: step, behavior: 'smooth' });
  });
});

// Fade sections in as they come on screen.
const parts = document.querySelectorAll(
  'section .head, .strip, .why > *, .path > *, .inside > *, .download > *'
);
if ('IntersectionObserver' in window) {
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('shown');
        watcher.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  parts.forEach((part) => {
    part.classList.add('reveal');
    watcher.observe(part);
  });
}

// The hero chart moves only while it can be seen, so it costs nothing
// once the visitor scrolls down.
const hero = document.getElementById('hero');
if ('IntersectionObserver' in window && hero) {
  new IntersectionObserver(([entry]) => {
    hero.classList.toggle('paused', !entry.isIntersecting);
  }).observe(hero);
}

// Hero heading types itself out when the page opens.
const headline = document.getElementById('headline');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (headline && !calm) {
  const lines = [...headline.querySelectorAll('.line1, .line2')];
  const texts = lines.map((line) => line.textContent);
  lines.forEach((line) => { line.textContent = ''; });
  headline.classList.add('typing');
  const caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');

  // Timing (milliseconds). The chart's gold line draws over exactly the same
  // time, so the line reaches its tip as the last letter is written.
  const START = 350;
  const PER_LETTER = 85;
  const BETWEEN_LINES = 380;
  const typingTime =
    (texts[0].length - 1) * PER_LETTER + BETWEEN_LINES + (texts[1].length - 1) * PER_LETTER;
  const trend = document.querySelector('.chart .trend');
  const dot = document.querySelector('.chart .dot');
  const pulse = document.querySelector('.chart .pulse');
  if (trend) {
    // Use the line's real length, so it starts drawing on the first letter.
    const length = Math.ceil(trend.getTotalLength());
    trend.style.strokeDasharray = length;
    trend.style.strokeDashoffset = length;
    trend.style.animationDelay = START + 'ms';
    trend.style.animationDuration = typingTime + 'ms';
    trend.style.animationTimingFunction = 'linear';
  }
  const doneAt = START + typingTime;
  if (dot) dot.style.animationDelay = doneAt + 'ms';
  if (pulse) pulse.style.animationDelay = doneAt + 150 + 'ms';

  let lineIndex = 0;
  let charIndex = 0;
  const typeNext = () => {
    const line = lines[lineIndex];
    line.textContent = texts[lineIndex].slice(0, ++charIndex);
    line.appendChild(caret);
    if (charIndex < texts[lineIndex].length) {
      setTimeout(typeNext, PER_LETTER);
    } else if (lineIndex < lines.length - 1) {
      lineIndex++;
      charIndex = 0;
      setTimeout(typeNext, BETWEEN_LINES);
    } else {
      // Done: the caret goes as soon as the last letter is written.
      caret.remove();
      headline.classList.remove('typing');
    }
  };
  setTimeout(typeNext, START);
}

document.getElementById('year').textContent = new Date().getFullYear();

// Phones are tall and narrow: show the WHOLE chart squeezed to fit, so the
// line still climbs from low on the left to high on the right.
(function () {
  var chart = document.querySelector('.chart');
  if (!chart) return;
  function fit() {
    chart.setAttribute('preserveAspectRatio',
      window.innerWidth <= 760 ? 'none' : 'xMidYMax slice');
  }
  fit();
  window.addEventListener('resize', fit);
})();
