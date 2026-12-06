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
});