(function () {
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme');
  var yearEl = document.getElementById('year');

  var projects = window.PORTFOLIO_PROJECTS || {};
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Tema claro / oscuro ----------
  try {
    if (localStorage.getItem('theme') === 'dark') root.setAttribute('data-theme', 'dark');
  } catch (e) {}

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (dark) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('theme', dark ? 'light' : 'dark'); } catch (e) {}
    });
  }

  // ---------- Video o animación junto al texto de cada tarjeta ----------
  // Se reproduce solo mientras la tarjeta está en pantalla.
  function attachMedia(card, project) {
    var text = document.createElement('div');
    text.className = 'card-text';
    while (card.firstChild) text.appendChild(card.firstChild);

    var media = document.createElement('div');
    media.className = 'card-media';

    var el;
    if (project.embed) {
      el = document.createElement('iframe');
      el.title = 'Animación de ' + project.title;
      el.setAttribute('tabindex', '-1');
    } else if (project.video) {
      el = document.createElement('video');
      el.muted = true;
      el.loop = true;
      el.playsInline = true;
      el.preload = 'none';
      el.poster = project.image || '';
    } else {
      el = document.createElement('img');
      el.src = project.image;
      el.alt = 'Vista previa de ' + project.title;
      el.loading = 'lazy';
    }
    media.appendChild(el);


    var iconSource = text.querySelector('.logo') || text.querySelector('.feature-list svg');
    if (iconSource) {
      var mini = document.createElement('div');
      mini.className = 'card-mini';
      mini.setAttribute('aria-hidden', 'true');
      mini.appendChild(iconSource.cloneNode(true));
      card.appendChild(mini);
    }

    card.classList.add('has-media');
    card.appendChild(media);
    card.appendChild(text);

    return {
      start: function () {
        if (project.embed) {
          if (!el.getAttribute('src')) el.src = project.embed;
          else if (el.contentWindow) el.contentWindow.postMessage('restart', '*');
        } else if (project.video && !reducedMotion) {
          if (el.getAttribute('data-src') !== project.video) {
            el.setAttribute('data-src', project.video);
            el.src = project.video;
          }
          el.play().catch(function () {});
        }
      },
      stop: function () {
        if (project.video && !project.embed) el.pause();
      },
    };
  }

  var controllers = new Map();
  document.querySelectorAll('.card[data-project]').forEach(function (card, index) {
    var project = projects[card.getAttribute('data-project')];
    if (!project || !(project.image || project.video || project.embed)) return;
    card.style.viewTransitionName = 'project-' + index;
    controllers.set(card, attachMedia(card, project));
  });

  // ---------- Al pasar el mouse, la tarjeta crece con su video ----------
  // La tarjeta crece en su misma fila y empuja al resto. Para que pasar de una
  // tarjeta a otra sea estable:
  //  · se decide mirando qué tarjeta está realmente bajo el puntero, nunca a mitad de una animación;
  //  · cerrar la anterior y abrir la nueva ocurre en un solo paso;
  //  · lo que está bajo el puntero se mantiene bajo el puntero, compensando el scroll.
  var openCard = null;
  var pendingCard;
  var pendingTimer = 0;
  var busy = 0;
  var pointer = { x: -1, y: -1 };

  function cardUnderPointer() {
    if (pointer.x < 0) return null;
    var el = document.elementFromPoint(pointer.x, pointer.y);
    var card = el && el.closest('.card.has-media');
    return card && controllers.has(card) ? card : null;
  }

  function gridRowOf(card) {
    var parent = card.parentElement;
    if (!parent || !parent.classList.contains('grid')) return '';
    var tops = [];
    Array.prototype.forEach.call(parent.children, function (el) {
      if (tops.indexOf(el.offsetTop) < 0) tops.push(el.offsetTop);
    });
    tops.sort(function (a, b) { return a - b; });
    return String(tops.indexOf(card.offsetTop) + 1);
  }

  // En un par, la tarjeta abierta se estira hacia su pareja y la pareja queda como
  // un cuadrado con su ícono. Devuelve true si la tarjeta pertenece a un par.
  var wideScreen = window.matchMedia('(min-width: 901px)');
  function setPair(card, open) {
    var pair = card.parentElement;
    if (!pair || !pair.classList.contains('pair') || !wideScreen.matches) return false;
    var first = pair.firstElementChild === card;
    var sibling = first ? card.nextElementSibling : card.previousElementSibling;
    pair.classList.toggle('open-first', open && first);
    pair.classList.toggle('open-second', open && !first);
    if (sibling) sibling.classList.toggle('is-mini', open);
    return true;
  }

  function apply(target) {
    if (target === openCard) return;
    // Ancla: el elemento bajo el puntero (o la tarjeta que se abre) no debe moverse en pantalla
    var under = pointer.x >= 0 ? document.elementFromPoint(pointer.x, pointer.y) : null;
    var anchor = target || (under && under.closest('.card, section')) || null;
    var before = anchor ? anchor.getBoundingClientRect().top : 0;

    var update = function () {
      if (openCard) {
        openCard.classList.remove('is-open');
        openCard.style.gridRow = '';
        setPair(openCard, false);
        controllers.get(openCard).stop();
      }
      openCard = target;
      if (target) {
        if (!setPair(target, true)) target.style.gridRow = gridRowOf(target);
        target.classList.add('is-open');
        controllers.get(target).start();
      }
      if (anchor) {
        var shift = anchor.getBoundingClientRect().top - before;
        if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
      }
    };

    busy++;
    var done = function () {
      busy--;
      evaluate();
    };
    if (document.startViewTransition && !reducedMotion) {
      document.startViewTransition(update).finished.finally(done);
    } else {
      update();
      done();
    }
  }

  // Revisa qué hay bajo el puntero y, si se mantiene un instante, abre o cierra
  function evaluate() {
    if (busy) return;
    var target = cardUnderPointer();
    if (target === openCard) {
      clearTimeout(pendingTimer);
      pendingCard = undefined;
      return;
    }
    if (target === pendingCard) return;
    pendingCard = target;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () {
      pendingCard = undefined;
      if (!busy && cardUnderPointer() === target) apply(target);
    }, target ? 250 : 200);
  }

  var frame = 0;
  function scheduleEvaluate() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      evaluate();
    });
  }

  // El navegador pausa los videos en pestañas ocultas; al volver, se reanuda el abierto
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && openCard) controllers.get(openCard).start();
  });

  var hoverCapable = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (hoverCapable) {
    document.addEventListener('pointermove', function (event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      scheduleEvaluate();
    }, { passive: true });
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    document.addEventListener('mouseout', function (event) {
      if (!event.relatedTarget) {
        pointer.x = -1;
        scheduleEvaluate();
      }
    });
  } else {
    // En pantallas táctiles, un toque abre o cierra
    controllers.forEach(function (_, card) {
      card.addEventListener('click', function (event) {
        if (event.target.closest('a, button') || busy) return;
        apply(openCard === card ? null : card);
      });
    });
  }
})();
