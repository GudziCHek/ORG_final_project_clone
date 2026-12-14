document.addEventListener('DOMContentLoaded', () => {
  console.log('Сайт инициализирован');

  // ==========================================
  // 1. ЭФФЕКТ ДВИЖЕНИЯ ФОНА ЗА МЫШЬЮ (ПАРАЛЛАКС)
  // ==========================================
  const heroSection = document.querySelector('.hero');
  const heroBg = document.querySelector('.hero__bg');

  if (heroSection && heroBg) {
    heroSection.addEventListener('mousemove', (e) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const mouseX = e.clientX - width / 2;
      const mouseY = e.clientY - height / 2;
      const moveX = (mouseX / width) * 80; 
      const moveY = (mouseY / height) * 80;
      heroBg.style.transform = `translate(${-moveX}px, ${-moveY}px)`;
    });

    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = `translate(0px, 0px)`;
    });
  }

  // ==========================================
  // 2. ЛОГИКА СЛАЙДЕРА (БЛОК "ГОРЬКИЙ НАКАНУНЕ ВОЙНЫ")
  // ==========================================
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.querySelector('.prev');
  const nextBtn = document.querySelector('.next');
  
  if (slides.length > 0) {
    let currentSlide = 0;
    let isAnimating = false;

    function showSlide(index, direction) {
      if (isAnimating || index === currentSlide) return;
      isAnimating = true;

      const current = slides[currentSlide];
      const next = slides[index];

      current.classList.remove('active');
      next.classList.add('active');
      next.classList.remove('anim-next', 'anim-prev');
      
      if (direction === 'next') {
        next.classList.add('anim-next');
      } else {
        next.classList.add('anim-prev');
      }

      dots.forEach(dot => dot.classList.remove('active'));
      if (dots[index]) dots[index].classList.add('active');

      setTimeout(() => {
        next.classList.remove('anim-next', 'anim-prev');
        currentSlide = index;
        isAnimating = false;
      }, 600); 
    }

    function nextSlide() {
      const nextIndex = (currentSlide + 1) % slides.length;
      showSlide(nextIndex, 'next');
    }

    function prevSlide() {
      const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
      showSlide(prevIndex, 'prev');
    }

    if (nextBtn && prevBtn) {
      nextBtn.addEventListener('click', nextSlide);
      prevBtn.addEventListener('click', prevSlide);
    }

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        if (index === currentSlide) return;
        const direction = index > currentSlide ? 'next' : 'prev';
        showSlide(index, direction);
      });
    });
  }

  // ==========================================
  // 3. ЛАЙТБОКС (УВЕЛИЧЕНИЕ КАРТИНОК)
  // ==========================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const slideImages = document.querySelectorAll('.slide__image'); 
  const closeBtn = document.querySelector('.lightbox__close');

  if (lightbox && slideImages.length > 0) {
    slideImages.forEach(img => {
      img.addEventListener('click', function() {
        const bgImage = this.style.backgroundImage;
        const imageUrl = bgImage.slice(5, -2); 
        
        if (imageUrl) {
          lightboxImg.src = imageUrl;
          lightbox.classList.add('active');
        }
      });
    });

    closeBtn.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        lightbox.classList.remove('active');
      }
    });
  }

  // ==========================================
  // 4. СЛАЙДЕР В БЛОКЕ "БАРБАРОССА"
  // ==========================================
  const bSlides = document.querySelectorAll('.b-slide');
  const bDots = document.querySelectorAll('.b-dot');
  const bPrevBtn = document.querySelector('.b-prev');
  const bNextBtn = document.querySelector('.b-next');
  
  if (bSlides.length > 0) {
    let bCurrent = 0;

    function showBSlide(index, direction) {
      bSlides.forEach(slide => {
        slide.classList.remove('active', 'anim-next', 'anim-prev');
      });
      bDots.forEach(dot => dot.classList.remove('active'));
      
      bSlides[index].classList.add('active');
      
      if (direction === 'next') {
        bSlides[index].classList.add('anim-next');
      } else {
        bSlides[index].classList.add('anim-prev');
      }

      if (bDots[index]) bDots[index].classList.add('active');
    }

    if (bNextBtn && bPrevBtn) {
      bNextBtn.addEventListener('click', () => {
        bCurrent = (bCurrent + 1) % bSlides.length;
        showBSlide(bCurrent, 'next');
      });
      bPrevBtn.addEventListener('click', () => {
        bCurrent = (bCurrent - 1 + bSlides.length) % bSlides.length;
        showBSlide(bCurrent, 'prev');
      });
    }

    bDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        if (index === bCurrent) return;
        const direction = index > bCurrent ? 'next' : 'prev';
        bCurrent = index;
        showBSlide(bCurrent, direction);
      });
    });
  }

  // ==========================================
  // 5. ИНТЕРАКТИВНАЯ КАРТА (LEAFLET)
  // ==========================================
  const mapContainer = document.getElementById('map');
  
  if (mapContainer) {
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
      `)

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
  }

  // ==========================================
  // 6. УНИВЕРСАЛЬНАЯ ЛОГИКА ДЛЯ ВСЕХ КАРТОЧЕК ОБЪЕКТОВ
  // ==========================================
  // Находим ВСЕ карточки на странице ОДИН РАЗ
  const allObjectCards = document.querySelectorAll('.object-card');

  allObjectCards.forEach(card => {
    // 1. Делаем карточку видимой
    card.classList.add('is-visible');

    // 2. Открытие/закрытие при наведении мыши
    card.addEventListener('mouseenter', () => {
      card.classList.add('is-open');
    });
    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-open');
    });

    // 3. Логика вкладок
    const tabBtns = card.querySelectorAll('.tab-btn');
    const tabContents = card.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        
        const targetId = btn.getAttribute('data-target');
        const targetContent = card.querySelector(`#${targetId}`);
        if (targetContent) {
          targetContent.classList.add('active');
        }
      });
    });

    // 4. Логика слайдера ВНУТРИ этой карточки
    const objSlides = card.querySelectorAll('.obj-slide');
    const objDots = card.querySelectorAll('.obj-dot');
    const objPrev = card.querySelector('.obj-prev');
    const objNext = card.querySelector('.obj-next');

    if (objSlides.length > 0) {
      let objCurrent = 0;

      const showObjSlide = (index) => {
        objSlides.forEach(s => s.classList.remove('active'));
        objDots.forEach(d => d.classList.remove('active'));
        
        objSlides[index].classList.add('active');
        if (objDots[index]) objDots[index].classList.add('active');
      };

      if (objNext && objPrev) {
        objNext.addEventListener('click', () => {
          objCurrent = (objCurrent + 1) % objSlides.length;
          showObjSlide(objCurrent);
        });
        objPrev.addEventListener('click', () => {
          objCurrent = (objCurrent - 1 + objSlides.length) % objSlides.length;
          showObjSlide(objCurrent);
        });
      }

      objDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
          objCurrent = index;
          showObjSlide(objCurrent);
        });
      });
    }
  });
});