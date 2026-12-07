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

      // Положение курсора относительно центра
      const mouseX = e.clientX - width / 2;
      const mouseY = e.clientY - height / 2;

      // Коэффициент 80 делает движение заметно активнее
      const moveX = (mouseX / width) * 80; 
      const moveY = (mouseY / height) * 80;

      // Применяем смещение
      heroBg.style.transform = `translate(${-moveX}px, ${-moveY}px)`;
    });

    // Возвращаем в исходное положение при уходе мыши
    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = `translate(0px, 0px)`;
    });
  }

  // ==========================================
  // 2. ЛОГИКА СЛАЙДЕРА
  // ==========================================
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.querySelector('.prev');
  const nextBtn = document.querySelector('.next');
  
  if (slides.length > 0) {
    let currentSlide = 0;
    let isAnimating = false; // Защита от быстрых кликов

    function showSlide(index, direction) {
      if (isAnimating || index === currentSlide) return;
      isAnimating = true;

      const current = slides[currentSlide];
      const next = slides[index];

      // 1. Мгновенно скрываем старый слайд
      current.classList.remove('active');

      // 2. Показываем новый слайд и добавляем ему класс анимации
      next.classList.add('active');
      
      // Удаляем старые классы анимации, если они были
      next.classList.remove('anim-next', 'anim-prev');
      
      // Добавляем нужный класс (направление)
      if (direction === 'next') {
        next.classList.add('anim-next');
      } else {
        next.classList.add('anim-prev');
      }

      // Обновляем точки
      dots.forEach(dot => dot.classList.remove('active'));
      if (dots[index]) dots[index].classList.add('active');

      // 3. Ждем окончания анимации (600мс), чтобы разблокировать кнопки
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
  // Находим все картинки внутри слайдера
  const slideImages = document.querySelectorAll('.slide__image'); 
  const closeBtn = document.querySelector('.lightbox__close');

  if (lightbox && slideImages.length > 0) {
    // Открытие при клике на картинку
    slideImages.forEach(img => {
      img.addEventListener('click', function() {
        // Берем ссылку на фон из inline-стиля (например, url('img/...'))
        const bgImage = this.style.backgroundImage;
        // Вытаскиваем сам путь из скобок
        const imageUrl = bgImage.slice(5, -2); 
        
        if (imageUrl) {
          lightboxImg.src = imageUrl;
          lightbox.classList.add('active');
        }
      });
    });

    // Закрытие по клику на крестик
    closeBtn.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    // Закрытие по клику на темный фон вокруг картинки
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });

    // Закрытие по нажатию клавиши Esc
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
      
      // Показываем нужный слайд
      bSlides[index].classList.add('active');
      
      // Добавляем класс направления для анимации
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
    // 1. Инициализируем карту и центрируем её на Нижнем Новгороде
    // Координаты: широта, долгота
    const map = L.map('map').setView([56.326944, 44.005556], 12);

    // 2. Добавляем слой карты (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    // 3. Создаем иконку (по умолчанию маркеры могут не отображаться из-за путей в Leaflet)
    // Можно использовать стандартную, но мы зададим кастомную или просто настроим пути:
    const factoryIcon = L.icon({
      iconUrl: 'img/icon-factory.svg', // Путь к нашей SVG иконке
      iconSize: [36, 36],              // Размер иконки (ширина, высота)
      iconAnchor: [18, 36],            // Точка привязки (низ иконки по центру)
      popupAnchor: [0, -36]            // Где откроется окошко относительно иконки
    });

    // 4. Добавляем маркеры (можно добавить сколько угодно)
    
    // Маркер 1: Горьковский автомобильный завод (ГАЗ)
    L.marker([56.254737, 43.893113], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Горьковский автомобильный завод (ГАЗ)</b><br>Крупнейшее предприятие, выпускавшее танки Т-60, Т-70 и СУ-76.');

    // Маркер 2: Завод «Красное Сормово»
    L.marker([56.353684, 43.873413], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Завод «Красное Сормово»</b><br>Выпускал танки Т-34 и подводные лодки.');

    // Маркер 3: Сокол
    L.marker([56.327391, 43.857522], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Авиастроительный завод «Сокол»</b><br>Выпускал авиацию');
      // Маркер 4: Двигатель революции
    L.marker([56.264862, 43.930833], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Двигатель революции</b><br>Выпускал авиацию');
       // Маркер 5: Новое Сормово
    L.marker([56.322230, 43.925911], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Новое Сормово</b><br>Выпускал авиацию');
       // Маркер 6: Нител
      L.marker([56.254167, 43.968724], {icon: factoryIcon})
      .addTo(map)
      .bindPopup('<b>Нител</b><br>Выпускал авиацию');
  }
});