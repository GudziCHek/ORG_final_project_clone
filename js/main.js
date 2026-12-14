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

  // Диалог поддерживает Escape и возвращает фокус на исходную фотографию.
  const lightbox = document.getElementById('lightbox');
  const enlargedImage = document.getElementById('lightbox-img');
  document.querySelectorAll('.slide__image').forEach(button => {
    button.addEventListener('click', () => {
      enlargedImage.src = button.querySelector('img').src;
      lightbox.showModal();
    });
  });
  lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });

  // Карточки открываются независимо. Наведение меняет только подсветку.
  document.querySelectorAll('.object-card').forEach(card => {
    const toggle = card.querySelector('.object-card__toggle');
    const content = card.querySelector('.object-card__content');
    const body = card.querySelector('.object-card__body');
    const tabs = [...card.querySelectorAll('.tab-btn')];
    let resizeAnimation;

    toggle.addEventListener('click', () => {
      resizeAnimation?.cancel();
      const expanded = card.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(expanded));
      content.toggleAttribute('inert', !expanded);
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
});

// Загрузка сторонней библиотеки карты не блокирует галереи и карточки.
window.addEventListener('load', () => {
  const mapContainer = document.getElementById('map');
  if (!window.L) {
    document.querySelector('.map-section__subtitle').textContent =
      'Не удалось загрузить карту. Все объекты можно посмотреть ниже.';
    mapContainer.hidden = true;
    mapContainer.closest('.map-section').classList.add('map-unavailable');
    return;
  }

  const map = L.map('map').setView([56.326944, 44.005556], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap',
    referrerPolicy: 'strict-origin-when-cross-origin'
  }).addTo(map);

  function createNumberedIcon(number, iconType) {
    const iconPath = iconType === 'factory' ? 'img/icon-factory.svg' : 'img/icon-monument.svg';

    return L.divIcon({
      className: 'custom-route-marker',
      html: `
        <div class="marker-wrapper">
          <div class="marker-number">${number}</div>
          <img src="${iconPath}" />
        </div>
      `,
      iconSize: [32, 48],
      iconAnchor: [16, 48],
      popupAnchor: [0, -48]
    });
  }

  // 1. Завод «Красное Сормово»
  L.marker([56.353684, 43.873413], { icon: createNumberedIcon(1, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Завод «Красное Сормово»</div>
        <div class="popup-body">
          <div class="popup-desc">Одно из ключевых поставщиков военно-морской техники для СССР.</div>
          <img src="img/objects/red-sormovo/building_new_1942.jpg" class="popup-image" alt="Красное Сормово">
        </div>
        <a href="#object-1" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 2. Авиастроительный завод «Сокол»
  L.marker([56.327391, 43.857522], { icon: createNumberedIcon(2, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title"> Авиастроительный завод «Сокол»</div>
        <div class="popup-body">
          <div class="popup-desc">Одно из старейших предприятий отечественной истребительной авиации, основанное в 1932 году.</div>
          <img src="img/objects/sokol/la7.jpeg" class="popup-image" alt="Красное Сормово">
        </div>
        <a href="#object-2" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 3. Горьковский машино­строительный Завод № 92 имени И. В. Сталина
  L.marker([56.327531, 43.907735], { icon: createNumberedIcon(3, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Горьковский машино­строительный Завод № 92 имени И. В. Сталина</div>
        <div class="popup-body">
          <div class="popup-desc">К началу войны являлся одним из ведущих артиллерийских предприятий СССР</div>
          <img src="img/objects/Gork_art_92/main_in_map.jpg" class="popup-image" alt="Красное Сормово">
        </div>
        <a href="#object-3" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 4. Памятник Бойцам фронта и тыла
  L.marker([56.266855, 43.910019], { icon: createNumberedIcon(4, 'monument') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Бойцам фронта и тыла</div>
        <div class="popup-body">
          <div class="popup-desc">У бывшей проходной завода «Электромаш» (ул. Федосеенко, 64, Сормовский район) стоят стела и макет реактивной установки «Катюша». Памятный знак посвящён фронтовикам и людям, которые трудились в тылу в 1941–1945 годах.</div>
          <img src="img/objects/04-katyusha/photos/sboky.jpg" class="popup-image" alt="Красное Сормово">
        </div>
        <a href="#object-4" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 5. Горьковский автомобильный завод (ГАЗ)
  L.marker([56.254737, 43.893113], { icon: createNumberedIcon(5, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Горьковский автомобильный завод</div>
        <div class="popup-body">
          <img src="img/objects/GAZ/main_in_map.png" class="popup-image" alt="ГАЗ">
          <div class="popup-desc">Крупнейшее предприятие, выпускавшее танки Т-60, Т-70 и СУ-76.</div>
        </div>
        <a href="#object-5" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 6. Монумент боевой и трудовой славы автозаводцев
  L.marker([56.246616, 43.872356], { icon: createNumberedIcon(6, 'monument') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Монумент боевой и трудовой славы автозаводцев</div>
        <div class="popup-body">
          <img src="img/objects/06-avtozavodtsy/photos/01-vid-sboku.jpg" class="popup-image" alt="ГАЗ">
          <div class="popup-desc">Монумент открыли 9 мая 1980 года, в день 35-летия Победы. Проект разработал архитектор Юрий Воскресенский. Два соединённых знамени на насыпном холме символизируют боевой и трудовой подвиг автозаводцев.</div>
        </div>
        <a href="#object-6" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 7. Двигатель революции
  L.marker([56.264862, 43.930833], { icon: createNumberedIcon(7, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Горьковский автомобильный завод</div>
        <div class="popup-body">
          <img src="img/objects/dvig_resol/work_in_stanok_3.jpg" class="popup-image" alt="ГАЗ">
          <div class="popup-desc">Крупнейшее в стране производителем дизельных двигателей, выпуская 25% всей продукции дизельных заводов СССР.</div>
        </div>
        <a href="#object-7" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 8. Нител
  L.marker([56.254167, 43.968724], { icon: createNumberedIcon(8, 'factory') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title"> Завод «НИТЕЛ»</div>
        <div class="popup-body">
          <div class="popup-desc">В годы войны радиотелефонный завод № 197 имени Ленина выпускал радиостанции, полевые телефоны и переговорные устройства для экипажей.</div>
          <img src="img/objects/Nitel/01-zavod-1930e.jpg" class="popup-image" alt="Красное Сормово">
        </div>
        <a href="#object-8" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

  // 9. Памятник Бойцам фронта и труженикам тыла
  L.marker([56.290209, 43.996507], { icon: createNumberedIcon(9, 'monument') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Бойцам фронта и труженикам тыла</div>
        <div class="popup-body">
          <img src="img/objects/09-beketova-nartova/photos/01-obshchiy-vid.jpg" class="popup-image" alt="Мемориал">
          <div class="popup-desc">Открыт 22 июня 2010 года. Мемориал в сквере Сталинградской битвы на Бекетова/Нартова.</div>
        </div>
        <a href="#object-9" class="popup-btn">Перейти к объекту</a>
      </div>
    `);

   // 10. Памятник Участникам войны и труженикам тыла
  L.marker([56.327222, 44.005000], { icon: createNumberedIcon(10, 'monument') })
    .addTo(map)
    .bindPopup(`
      <div class="popup-layout">
        <div class="popup-title">Участникам войны и труженикам тыла</div>
        <div class="popup-body">
          <img src="img/objects/10-gorkovchane-frontu/photos/03-truzheniki-tyla.jpg" class="popup-image" alt="Мемориал">
          <div class="popup-desc">Мемориал «Горьковчане — фронту» в Нижегородском кремле. Открыт 8 мая 1975 года.</div>
        </div>
        <a href="#object-10" class="popup-btn">Перейти к объекту</a>
      </div>
    `);
});
