document.addEventListener('DOMContentLoaded', () => {
  console.log('Сайт инициализирован');

  // --- Эффект движения фона за мышью ---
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

      // Применяем смещение без зума (scale убран)
      heroBg.style.transform = `translate(${-moveX}px, ${-moveY}px)`;
    });

    // Возвращаем в исходное положение при уходе мыши
    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = `translate(0px, 0px)`;
    });
  }
});