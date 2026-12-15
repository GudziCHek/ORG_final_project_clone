// Карта загружается независимо от карточек и галерей.
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.map-section');
  const container = document.getElementById('map');
  const preview = document.getElementById('map-preview');
  const goToCard = preview.querySelector('.popup-btn');
  const closeButton = preview.querySelector('.popup-close');
  const reset = section.querySelector('.map-reset');
  const plus = section.querySelector('.map-plus');
  const minus = section.querySelector('.map-minus');

  // Номер связывает метку, краткое описание и единственный заголовок в HTML.
  const places = [
    {
      id: 1, coords: [56.353684, 43.873413], type: 'factory',
      photo: 'img/objects/red-sormovo/building_new_1942.jpg',
      text: 'Один из ключевых поставщиков военно-морской техники для СССР.'
    },
    {
      id: 2, coords: [56.327391, 43.857522], type: 'factory',
      photo: 'img/objects/sokol/la7.jpeg',
      text: 'Одно из старейших предприятий отечественной авиации, основанное в 1932 году.'
    },
    {
      id: 3, coords: [56.327531, 43.907735], type: 'factory',
      photo: 'img/objects/Gork_art_92/main_in_map.jpg',
      text: 'К началу войны завод имени И. В. Сталина был одним из ведущих артиллерийских предприятий СССР.'
    },
    {
      id: 4, coords: [56.266855, 43.910019], type: 'monument',
      photo: 'img/objects/04-katyusha/photos/sboky.jpg',
      text: 'У проходной завода «Электромаш» стоят стела и макет «Катюши» в память о фронтовиках и тружениках тыла.'
    },
    {
      id: 5, coords: [56.254737, 43.893113], type: 'factory',
      photo: 'img/objects/GAZ/main_in_map.png',
      text: 'Крупнейшее предприятие, выпускавшее танки Т-60, Т-70 и СУ-76.'
    },
    {
      id: 6, coords: [56.246616, 43.872356], type: 'monument',
      photo: 'img/objects/06-avtozavodtsy/photos/01-vid-sboku.jpg',
      text: 'Два знамени символизируют подвиг автозаводцев на фронте и в тылу. Монумент открыли 9 мая 1980 года.'
    },
    {
      id: 7, coords: [56.264862, 43.930833], type: 'factory',
      photo: 'img/objects/dvig_resol/work_in_stanok_3.jpg',
      text: 'До войны предприятие выпускало 25% всей продукции дизельных заводов СССР.'
    },
    {
      id: 8, coords: [56.254167, 43.968724], type: 'factory',
      photo: 'img/objects/Nitel/01-zavod-1930e.jpg',
      text: 'В годы войны здесь выпускали радиостанции, полевые телефоны и переговорные устройства для экипажей.'
    },
    {
      id: 9, coords: [56.290209, 43.996507], type: 'monument',
      photo: 'img/objects/09-beketova-nartova/photos/01-obshchiy-vid.jpg',
      text: 'Мемориал в сквере Сталинградской битвы открыли 22 июня 2010 года.'
    },
    {
      id: 10, coords: [56.327222, 44.005000], type: 'monument',
      photo: 'img/objects/10-gorkovchane-frontu/photos/03-truzheniki-tyla.jpg',
      text: 'Мемориал «Горьковчане — фронту» в Нижегородском кремле. Открыт 8 мая 1975 года.'
    }
  ];
  for (const place of places) {
    place.hash = '#object-' + place.id;
    place.title = document.querySelector(place.hash + ' .object-card__toggle').textContent.trim();
  }

  let selected = null;

  function closePreview(restoreFocus = false) {
    if (!selected) return;
    selected.setAttribute('aria-expanded', 'false');
    preview.hidden = true;
    if (restoreFocus) selected.focus({ preventScroll: true });
    selected = null;
  }

  function positionPreview() {
    // Окно привязано к рамке. Для показа описания не нужно сдвигать карту за её границы.
    if (!selected) return;
    const rect = section.querySelector('.map-stage').getBoundingClientRect();
    const pin = selected.getBoundingClientRect();
    preview.classList.toggle('on-left', pin.left + pin.width / 2 > rect.left + rect.width / 2);
    const above = pin.top - rect.top - 18;
    const below = rect.bottom - pin.bottom - 30;
    const room = Math.max(above, below);
    preview.classList.toggle('on-top', above > below);
    preview.classList.toggle('is-compact', room < 300);
    preview.style.setProperty('--room', Math.floor(room) + 'px');
  }

  function openPreview(place, element) {
    if (selected === element) {
      closePreview(true);
      return;
    }
    closePreview();
    selected = element;
    selected.setAttribute('aria-expanded', 'true');
    const type = place.type === 'factory' ? 'Завод' : 'Памятник';
    preview.querySelector('.popup-kind').textContent = type;
    preview.querySelector('.popup-title').textContent = place.title;
    preview.querySelector('.popup-image').src = place.photo;
    preview.querySelector('.popup-desc').textContent = place.text;
    goToCard.href = place.hash;
    positionPreview();
    preview.hidden = false;
    preview.querySelector('.popup-body').scrollTop = 0;
    goToCard.focus({ preventScroll: true });
    const panel = preview.getBoundingClientRect();
    if (panel.top < 0 || panel.bottom > window.innerHeight) {
      preview.scrollIntoView({ block: 'center' });
    }
  }

  closeButton.addEventListener('click', () => closePreview(true));
  section.addEventListener('keydown', event => {
    if (event.key === 'Escape' && selected) {
      event.preventDefault();
      closePreview(true);
    }
  });

  // Если файл библиотеки отсутствует, остаются те же описания и ссылки на полные карточки.
  if (!window.L) {
    section.classList.add('map-unavailable');
    section.querySelector('.map-section__subtitle').textContent =
      'Карта не загрузилась. Выберите объект из списка.';
    container.hidden = true;
    const list = document.createElement('div');
    list.className = 'map-index';
    container.after(list);
    for (const place of places) {
      const row = document.createElement('button');
      row.type = 'button';
      row.textContent = place.title;
      row.setAttribute('aria-expanded', 'false');
      row.setAttribute('aria-controls', preview.id);
      row.addEventListener('click', () => openPreview(place, row));
      list.append(row);
    }
    return;
  }

  // Прямоугольник вокруг Нижнего Новгорода с небольшим запасом по краям.
  const city = L.latLngBounds([56.18, 43.67], [56.42, 44.20]);
  const points = L.latLngBounds(places.map(place => place.coords));
  const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // При открытии HTML с диска у запросов нет веб-адреса источника.
  const webOrigin = ['http:', 'https:'].includes(location.protocol);
  const localLimit = 14;
  const detailLimit = 18;
  // Без 3D-преобразований Leaflet поддерживает только целые уровни масштаба.
  if (!L.Browser.any3d) section.classList.add('map-basic');
  const map = L.map(container, {
    maxBounds: city,
    maxBoundsViscosity: 1,
    minZoom: 11,
    maxZoom: webOrigin && navigator.onLine ? detailLimit : localLimit,
    zoomSnap: 0.125,
    zoomControl: false,
    bounceAtZoomLimits: false,
    touchZoom: 'center',
    zoomAnimation: motion,
    fadeAnimation: motion,
    trackResize: false
  });

  let atOverview = true;
  let resizing = false;
  let zooming = false;
  let pendingOverview = false;
  let pendingResize = false;

  function syncControls() {
    minus.disabled = map.getZoom() <= map.getMinZoom();
    plus.disabled = map.getZoom() >= map.getMaxZoom();
    container.classList.toggle('compact-pins', map.getZoom() < 11.5);
  }

  function fitObjects() {
    // Leaflet не принимает новый масштаб во время плавного приближения.
    if (zooming) {
      pendingOverview = true;
      return;
    }
    map.fitBounds(points, {
      paddingTopLeft: [26, 79],
      paddingBottomRight: [26, 16],
      animate: false
    });
    atOverview = true;
    syncControls();
  }

  function resizeMap() {
    if (zooming) {
      pendingResize = true;
      return;
    }
    resizing = true;
    // Отложенная проверка границ не даёт старому масштабу сдвинуть новый обзор.
    map.invalidateSize({ animate: false, debounceMoveend: true });
    // В широком окне минимальный масштаб больше. Сначала снимаем прежнее ограничение.
    map.setMinZoom(11);
    const minZoom = map.getBoundsZoom(city, true, [-4, -4]);
    if (map.getZoom() < minZoom) {
      map.setView(map.getCenter(), minZoom, { animate: false });
    }
    map.setMinZoom(minZoom);
    if (atOverview) fitObjects();
    else map.panInsideBounds(city, { animate: false });
    syncControls();
    positionPreview();
    resizing = false;
  }

  resizeMap();
  map.on('zoomstart', () => { zooming = true; });
  map.on('zoomend', () => {
    zooming = false;
    syncControls();
    if (pendingResize || pendingOverview) {
      requestAnimationFrame(() => {
        if (pendingOverview) atOverview = true;
        pendingOverview = pendingResize = false;
        resizeMap();
      });
    }
  });
  map.on('dragstart zoomstart', () => {
    if (resizing) return;
    atOverview = false;
    closePreview();
  });
  map.on('click', () => closePreview());
  map.on('moveend', positionPreview);
  plus.addEventListener('click', () => map.zoomIn());
  minus.addEventListener('click', () => map.zoomOut());
  reset.addEventListener('click', () => {
    closePreview();
    fitObjects();
  });
  if (window.ResizeObserver) {
    new ResizeObserver(resizeMap).observe(container);
  } else {
    window.addEventListener('resize', resizeMap);
  }

  // Обзор города находится в проекте. Границы растра заданы в проекции карты.
  const overviewPane = map.createPane('overview');
  overviewPane.style.zIndex = '150';
  overviewPane.style.pointerEvents = 'none';
  L.imageOverlay('img/nn-overview.webp', [[56.175, 43.665], [56.425, 44.205]], {
    pane: 'overview',
    alt: 'Обзорная карта Нижнего Новгорода'
  }).addTo(map);

  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution(
    '<a href="https://openmaptiles.org/">© OpenMapTiles</a> · Data from ' +
    '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  );

  // Подписи отдельным слоем сохраняют читаемый размер при изменении масштаба.
  const labels = [
    ['Нижний Новгород', 56.315, 43.971, 'city'],
    ['Бор', 56.35983, 44.05427, 'town'],
    ['Волга', 56.3498, 43.950, 'volga'],
    ['Ока', 56.2899, 43.963, 'oka'],
    ['Дубравный', 56.39066, 43.74211, 'town'],
    ['Горбатовка', 56.25996, 43.74408, 'town'],
    ['Афонино', 56.26774, 44.09118, 'town'],
    ['Новинки', 56.20293, 43.87748, 'town'],
    ['Ждановский', 56.20689, 44.10268, 'town']
  ];
  for (const [text, lat, lng, style] of labels) {
    L.tooltip({
      pane: 'overview', direction: 'center', permanent: true, opacity: 1,
      className: 'overview-label label-' + style
    }).setLatLng([lat, lng]).setContent(`<span>${text}</span>`).addTo(map);
  }

  // Улицы загружаются только при приближении на опубликованном сайте.
  // Если сеть недоступна, метки и обзорный слой остаются на месте.
  const note = section.querySelector('.map-note');
  const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    minZoom: 13,
    maxZoom: detailLimit,
    noWrap: true,
    referrerPolicy: 'strict-origin-when-cross-origin'
  });

  function updateStatus() {
    note.hidden = map.hasLayer(streets) || map.getZoom() < 12.5;
    syncControls();
  }

  function useLocalMap() {
    streets.remove();
    map.setMaxZoom(localLimit);
    updateStatus();
  }

  function enableStreets() {
    if (!webOrigin || !navigator.onLine) return;
    map.setMaxZoom(detailLimit);
    streets.addTo(map);
    updateStatus();
  }

  streets.on('tileerror', useLocalMap);
  map.on('zoomend', updateStatus);
  window.addEventListener('offline', useLocalMap);
  window.addEventListener('online', enableStreets);
  enableStreets();

  for (const place of places) {
    const icon = L.divIcon({
      className: 'custom-route-marker',
      html: `<span class="marker-wrapper">
        <span class="marker-number">${place.id}</span>
        <img src="img/icon-${place.type}.svg" alt="">
      </span>`,
      iconSize: [34, 64],
      iconAnchor: [17, 64]
    });
    const label = `${place.id}. ${place.title}`;
    const marker = L.marker(place.coords, { icon, title: label, riseOnHover: true }).addTo(map);
    const pin = marker.getElement();
    pin.setAttribute('role', 'button');
    pin.setAttribute('aria-label', label);
    pin.setAttribute('aria-controls', preview.id);
    pin.setAttribute('aria-expanded', 'false');
    marker.on('click', () => openPreview(place, pin));
    pin.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        openPreview(place, pin);
      }
    });
  }
});
