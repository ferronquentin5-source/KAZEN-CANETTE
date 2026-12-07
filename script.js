(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add('is-visible'));

  // Snow is deliberately restrained; requestAnimationFrame pauses when the tab is hidden.
  const layer = document.querySelector('.snow-layer');
  if (!reduceMotion && !lowPower && layer) {
    const count = window.innerWidth < 650 ? 18 : 38;
    const flakes = [];
    for (let i = 0; i < count; i++) {
      const node = document.createElement('i');
      node.className = 'flake';
      const size = 1.5 + Math.random() * 3.2;
      node.style.width = `${size}px`; node.style.height = `${size}px`;
      layer.appendChild(node);
      flakes.push({ node, x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        speed: .25 + Math.random() * .65, drift: (Math.random() - .5) * .34, depth: .35 + Math.random() * .65 });
    }
    let pointerX = 0, pointerY = 0, frame;
    window.addEventListener('pointermove', e => { pointerX = (e.clientX / innerWidth - .5) * 10; pointerY = (e.clientY / innerHeight - .5) * 5; }, { passive: true });
    let last = 0;
    function animate(time) {
      if (document.hidden) { frame = requestAnimationFrame(animate); return; }
      if (time - last > 28) {
        flakes.forEach(f => {
          f.y += f.speed * f.depth * 1.1; f.x += f.drift + pointerX * .008 * f.depth;
          if (f.y > innerHeight + 8) { f.y = -8; f.x = Math.random() * innerWidth; }
          if (f.x < -8) f.x = innerWidth + 8; if (f.x > innerWidth + 8) f.x = -8;
          f.node.style.transform = `translate3d(${f.x + pointerX * f.depth}px,${f.y + pointerY * f.depth}px,0)`;
          f.node.style.opacity = .25 + f.depth * .5;
        });
        last = time;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else frame = requestAnimationFrame(animate); });
  }

  // Very subtle hero parallax, disabled on touch and reduced-motion devices.
  const hero = document.querySelector('.hero');
  if (hero && !reduceMotion && matchMedia('(hover:hover) and (pointer:fine)').matches && !lowPower) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, hero.offsetHeight);
        hero.querySelector('.hero-mountains').style.transform = `translate3d(0,${y * .08}px,0)`;
        ticking = false;
      });
      ticking = true;
    }, { passive: true });
  }
})();