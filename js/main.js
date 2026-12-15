document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const background = hero.querySelector('.hero__bg');

  hero.addEventListener('mousemove', event => {
    if (reducedMotion.matches) return;
    const dx = (0.5 - event.clientX / window.innerWidth) * 80;
    const dy = (0.5 - event.clientY / window.innerHeight) * 80;
    background.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  hero.addEventListener('mouseleave', () => { background.style.transform = ''; });

  const lightbox = document.getElementById('lightbox');
  const enlargedImage = document.getElementById('lightbox-img');
  const photoCount = lightbox.querySelector('.lightbox__count');
  let photos = [];
  let photoIndex = 0;

  // Вписываем снимок в свободную часть окна, сохраняя исходные пропорции.
  enlargedImage.addEventListener('load', () => {
    const ratio = enlargedImage.naturalWidth / enlargedImage.naturalHeight;
    enlargedImage.style.setProperty('--photo-ratio', ratio);
  });

  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const source = photos[photoIndex].querySelector('img');
    enlargedImage.alt = source.alt || 'Архивная фотография';
    enlargedImage.src = source.src;
    photoCount.textContent = `${photoIndex + 1} из ${photos.length}`;
  }

  lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lightbox__prev').addEventListener('click', () => showPhoto(photoIndex - 1));
  lightbox.querySelector('.lightbox__next').addEventListener('click', () => showPhoto(photoIndex + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  lightbox.addEventListener('close', () => {
    // В галерее оставляем последний просмотренный снимок.
    if (lightbox.open || !photos.length) return;
    const button = photos[photoIndex];
    const slide = button.closest('.carousel__slide');
    if (!slide.classList.contains('active')) {
      const carousel = slide.closest('.carousel');
      const index = [...carousel.querySelectorAll('.carousel__slide')].indexOf(slide);
      carousel.querySelectorAll('.carousel__dot')[index].click();
    }
    button.focus({ preventScroll: true });
    enlargedImage.removeAttribute('src');
    photos = [];
  });

  // Коллажи довоенного Горького листаются по пять фото внутри одного сюжета.
  document.querySelectorAll('.photo-trigger').forEach(button => {
    const group = button.closest('.slide') || button.closest('.carousel');
    const label = button.querySelector('img').alt;
    if (label) button.setAttribute('aria-label', `Увеличить фотографию — ${label}`);
    button.addEventListener('click', () => {
      photos = [...group.querySelectorAll('.photo-trigger')];
      showPhoto(photos.indexOf(button));
      lightbox.showModal();
    });
  });

  // Все галереи независимы. Индекс меняется при нажатии, без задержки на анимацию.
  document.querySelectorAll('.carousel').forEach(carousel => {
    const slides = [...carousel.querySelectorAll('.carousel__slide')];
    const dots = [...carousel.querySelectorAll('.carousel__dot')];
    let index = slides.findIndex(slide => slide.classList.contains('active'));

    function show(target, direction) {
      const next = (target + slides.length) % slides.length;
      if (index === next) return;

      slides[index].classList.remove('active', 'anim-next', 'anim-prev');
      dots[index].classList.remove('active');
      dots[index].removeAttribute('aria-current');
      slides[next].classList.add('active', direction);
      dots[next].classList.add('active');
      dots[next].setAttribute('aria-current', 'true');
      index = next;
    }

    carousel.querySelector('.carousel__prev').addEventListener('click', () => show(index - 1, 'anim-prev'));
    carousel.querySelector('.carousel__next').addEventListener('click', () => show(index + 1, 'anim-next'));
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => show(i, i > index ? 'anim-next' : 'anim-prev'));
    });
    carousel.querySelector('.carousel__controls').addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const forward = event.key === 'ArrowRight';
      show(index + (forward ? 1 : -1), forward ? 'anim-next' : 'anim-prev');
      if (event.target.matches('.carousel__dot')) dots[index].focus({ preventScroll: true });
    });
  });

  function setCardState(card, expanded) {
    card.classList.toggle('is-open', expanded);
    card.querySelector('.object-card__toggle').setAttribute('aria-expanded', String(expanded));
    card.querySelector('.object-card__content').toggleAttribute('inert', !expanded);
  }

  // При переходе с карты полная высота нужна до прокрутки, особенно у последней карточки.
  let highlighted;
  let highlightTimer;
  function revealObject(hash) {
    const section = document.getElementById(hash.slice(1));
    if (!section?.matches('.objects-section')) return;
    const card = section.querySelector('.object-card');
    clearTimeout(highlightTimer);
    highlighted?.classList.remove('is-target');
    highlighted = card;
    card.classList.add('is-target');
    setCardState(card, true);
    highlightTimer = setTimeout(() => card.classList.remove('is-target'), 2600);
  }

  function followTarget(hash, remember) {
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    const goingBack = hash === '#map';
    if (!goingBack) revealObject(hash);
    const target = goingBack ? section.closest('.map-frame') : section;
    const focus = goingBack
      ? (document.querySelector('.map-preview:not([hidden]) .popup-close') || document.querySelector('.map-reset'))
      : section.querySelector('.object-card__toggle');
    if (remember && location.hash !== hash) {
      // При ограничении частоты записи истории самим браузером переход всё равно работает.
      try {
        history.pushState(null, '', hash);
      } catch (error) {
        if (error.name !== 'SecurityError') throw error;
      }
    }
    focus?.focus({ preventScroll: true });
    target.scrollIntoView({
      block: goingBack ? 'center' : 'start',
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  }

  document.querySelectorAll('.popup-btn, .back-to-map').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
      event.preventDefault();
      followTarget(link.hash, true);
    });
  });

  // Прямые ссылки и переход назад/вперёд в истории браузера.
  if (location.hash.startsWith('#object-')) followTarget(location.hash, false);
  window.addEventListener('hashchange', () => {
    if (location.hash === '#map' || location.hash.startsWith('#object-')) {
      followTarget(location.hash, false);
    }
  });

  // Карточки открываются независимо. Наведение меняет только подсветку.
  document.querySelectorAll('.object-card').forEach(card => {
    const toggle = card.querySelector('.object-card__toggle');
    const body = card.querySelector('.object-card__body');
    const tabs = [...card.querySelectorAll('.tab-btn')];
    let resizeAnimation;

    toggle.addEventListener('click', () => {
      resizeAnimation?.cancel();
      card.classList.remove('is-target');
      setCardState(card, !card.classList.contains('is-open'));
    });

    tabs.forEach(tab => {
      tab.setAttribute('aria-controls', tab.dataset.target);
      tab.setAttribute('aria-pressed', String(tab.classList.contains('active')));
      tab.addEventListener('click', () => {
        if (tab.classList.contains('active')) return;
        const oldHeight = body.getBoundingClientRect().height;
        resizeAnimation?.cancel();

        tabs.forEach(button => {
          const selected = tab === button;
          button.classList.toggle('active', selected);
          button.setAttribute('aria-pressed', String(selected));
          document.getElementById(button.dataset.target).classList.toggle('active', selected);
        });

        // Переход начинается с текущей высоты, даже если предыдущий ещё идёт.
        // В конце высоту снова задаёт содержимое, в том числе при смене масштаба.
        if (reducedMotion.matches || !body.animate) return;
        const newHeight = body.getBoundingClientRect().height;
        if (newHeight !== oldHeight) {
          resizeAnimation = body.animate(
            [{ height: `${oldHeight}px` }, { height: `${newHeight}px` }],
            { duration: 260, easing: 'ease-out' }
          );
        }
      });
    });
  });
  // ==========================================
  // 8. ПЕРЕКЛЮЧЕНИЕ ГРАФИКОВ (СТАТИСТИКА)
  // ==========================================
  const statsTabs = document.querySelectorAll('.stats-tab');
  const statsPanels = document.querySelectorAll('.stats-panel');

  if (statsTabs.length > 0) {
    statsTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Убираем активный класс у всех табов и панелей
        statsTabs.forEach(t => t.classList.remove('active'));
        statsPanels.forEach(p => p.classList.remove('active'));

        // Активируем нажатый таб
        tab.classList.add('active');

        // Показываем нужную панель
        const targetId = 'stats-' + tab.getAttribute('data-stats');
        const targetPanel = document.getElementById(targetId);
        if (targetPanel) {
          targetPanel.classList.add('active');
        }
      });
    });
  }
});
