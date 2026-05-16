document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("cameraCanvas");
  const context = canvas.getContext("2d");
  const frameCount = 240;
  const images = [];
  let loadedImages = 0;
  
  // Elements for scroll animations
  const contents = document.querySelectorAll('.content');
  const navbar = document.getElementById('navbar');

  // Set canvas size to window size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render(currentFrame);
  }

  window.addEventListener('resize', resizeCanvas);
  
  // Preload images
  const currentFrame = index => (
    `images/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
  );

  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    img.onload = () => {
      loadedImages++;
      // Once the first image is loaded, draw it to avoid blank screen
      if (loadedImages === 1) {
        resizeCanvas();
      }
    };
    images.push(img);
  }

  // Draw image on canvas, maintaining aspect ratio and covering the area (object-fit: cover equivalent)
  function render(frameIndex) {
    if (!images[frameIndex] || !images[frameIndex].complete) return;
    
    const img = images[frameIndex];
    
    // Clear canvas
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate aspect ratio to cover canvas
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, drawX, drawY;

    if (canvasRatio > imgRatio) {
      // Canvas is wider than image
      drawWidth = canvas.width;
      drawHeight = canvas.width / imgRatio;
      drawX = 0;
      drawY = (canvas.height - drawHeight) / 2;
    } else {
      // Canvas is taller than image
      drawWidth = canvas.height * imgRatio;
      drawHeight = canvas.height;
      drawX = (canvas.width - drawWidth) / 2;
      drawY = 0;
    }

    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  // Scroll mapping logic
  let lastKnownScrollPosition = 0;
  let ticking = false;

  function onScroll() {
    lastKnownScrollPosition = window.scrollY;
    
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateBasedOnScroll(lastKnownScrollPosition);
        ticking = false;
      });
      ticking = true;
    }
  }

  function updateBasedOnScroll(scrollPos) {
    // 1. Calculate scroll progress (0 to 1)
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    let scrollProgress = 0;
    
    if (maxScroll > 0) {
      scrollProgress = scrollPos / maxScroll;
    }
    
    // Clamp progress
    scrollProgress = Math.max(0, Math.min(1, scrollProgress));

    // 2. Map progress to frame index
    // Frame index is 0-based for the array, so 0 to 239
    const frameIndex = Math.min(
      frameCount - 1,
      Math.floor(scrollProgress * frameCount)
    );
    
    render(frameIndex);

    // 3. Update Navbar visibility
    if (scrollProgress > 0.02) {
      navbar.classList.add('visible');
    } else {
      navbar.classList.remove('visible');
    }

    // 4. Update Content block opacities based on their data-start and data-end
    contents.forEach(content => {
      const start = parseFloat(content.getAttribute('data-start'));
      const end = parseFloat(content.getAttribute('data-end'));
      
      // We want the text to fade in, stay visible, and fade out within its range
      // Let's create a smooth transition: fade in first 20% of range, fade out last 20%
      const range = end - start;
      const fadeMargin = range * 0.2; // 20% fade margin
      
      let opacity = 0;
      let transformY = 0;

      if (scrollProgress >= start && scrollProgress <= end) {
        if (scrollProgress < start + fadeMargin) {
          // Fading in
          const localProgress = (scrollProgress - start) / fadeMargin;
          opacity = localProgress;
          transformY = 20 * (1 - localProgress); // Slide up slightly
        } else if (scrollProgress > end - fadeMargin) {
          // Fading out
          const localProgress = (end - scrollProgress) / fadeMargin;
          opacity = localProgress;
          transformY = -20 * (1 - localProgress); // Slide up slightly to exit
        } else {
          // Fully visible
          opacity = 1;
          transformY = 0;
        }
      }

      content.style.opacity = opacity;
      
      // Keep centering transform for center-content, but add our y-translation
      if (content.classList.contains('center-content') && !content.parentElement.classList.contains('cta-section')) {
        content.style.transform = `translateY(calc(-50% + ${transformY}px))`;
      } else if (content.parentElement.classList.contains('cta-section')) {
        content.style.transform = `translateY(calc(-100% + ${transformY}px))`;
      } else {
        content.style.transform = `translateY(calc(-50% + ${transformY}px))`;
      }
    });
  }

  // Init
  window.addEventListener("scroll", onScroll);
  // Initial call to set up opacities
  updateBasedOnScroll(window.scrollY);
});
