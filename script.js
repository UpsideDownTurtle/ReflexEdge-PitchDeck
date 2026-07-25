/* ============================================
   ReflexEdge Pitch Deck — JavaScript
   Keyboard-navigable, touch-enabled slide deck
   ============================================ */

(function() {
    'use strict';

    let currentSlide = 1;
    const totalSlides = 14;
    let isTransitioning = false;
    let touchStartX = 0;
    let touchEndX = 0;

    // DOM refs
    const slides = [];
    const progressBar = document.getElementById('progressBar');
    const slideCounter = document.getElementById('slideCounter');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const keyboardHint = document.getElementById('keyboardHint');

    // Initialize
    function init() {
        for (let i = 1; i <= totalSlides; i++) {
            const slide = document.getElementById(`slide-${i}`);
            if (slide) slides.push(slide);
        }
        
        showSlide(1);
        bindEvents();
        
        // Hide keyboard hint after first interaction
        setTimeout(() => {
            if (keyboardHint) keyboardHint.classList.add('hidden');
        }, 5000);
    }

    function bindEvents() {
        // Keyboard navigation
        document.addEventListener('keydown', handleKeydown);
        
        // Touch support
        document.addEventListener('touchstart', handleTouchStart, { passive: true });
        document.addEventListener('touchend', handleTouchEnd, { passive: true });
        
        // Click on sides for navigation
        document.addEventListener('click', handleClick);
        
        // Mouse wheel
        document.addEventListener('wheel', handleWheel, { passive: false });
    }

    function handleKeydown(e) {
        hideHint();
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
            case 'PageDown':
                e.preventDefault();
                nextSlide();
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
            case 'PageUp':
                e.preventDefault();
                prevSlide();
                break;
            case 'Home':
                e.preventDefault();
                goToSlide(1);
                break;
            case 'End':
                e.preventDefault();
                goToSlide(totalSlides);
                break;
            case 'f':
            case 'F':
                toggleFullscreen();
                break;
        }
        
        // Number keys for direct slide access
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9) {
            goToSlide(num);
        }
    }

    function handleTouchStart(e) {
        touchStartX = e.changedTouches[0].screenX;
    }

    function handleTouchEnd(e) {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) nextSlide();
            else prevSlide();
        }
    }

    function handleClick(e) {
        // Don't navigate if clicking on interactive elements
        if (e.target.closest('.nav-btn, .nav-controls, a, button')) return;
        
        const x = e.clientX;
        const w = window.innerWidth;
        
        if (x > w * 0.75) nextSlide();
        else if (x < w * 0.25) prevSlide();
    }

    let wheelTimeout = null;
    function handleWheel(e) {
        e.preventDefault();
        if (wheelTimeout) return;
        
        wheelTimeout = setTimeout(() => {
            wheelTimeout = null;
        }, 800);
        
        if (e.deltaY > 0) nextSlide();
        else if (e.deltaY < 0) prevSlide();
    }

    function hideHint() {
        if (keyboardHint) keyboardHint.classList.add('hidden');
    }

    // Slide navigation
    window.nextSlide = function() {
        if (isTransitioning || currentSlide >= totalSlides) return;
        goToSlide(currentSlide + 1);
    };

    window.prevSlide = function() {
        if (isTransitioning || currentSlide <= 1) return;
        goToSlide(currentSlide - 1);
    };

    function goToSlide(n) {
        if (n < 1 || n > totalSlides || n === currentSlide || isTransitioning) return;
        
        hideHint();
        isTransitioning = true;
        
        const oldSlide = slides[currentSlide - 1];
        const newSlide = slides[n - 1];
        const goingForward = n > currentSlide;
        
        // Animate out current slide
        if (oldSlide) {
            oldSlide.classList.remove('active');
            oldSlide.classList.add(goingForward ? 'prev' : '');
            setTimeout(() => {
                oldSlide.classList.remove('prev');
            }, 500);
        }
        
        // Prepare new slide
        if (newSlide) {
            // Reset position
            newSlide.style.transition = 'none';
            newSlide.style.transform = goingForward ? 'translateX(60px)' : 'translateX(-60px)';
            newSlide.style.opacity = '0';
            
            // Force reflow
            newSlide.offsetHeight;
            
            // Animate in
            newSlide.style.transition = '';
            newSlide.classList.add('active');
            newSlide.style.transform = '';
            newSlide.style.opacity = '';
        }
        
        currentSlide = n;
        updateUI();
        
        setTimeout(() => {
            isTransitioning = false;
        }, 500);
    }

    function showSlide(n) {
        slides.forEach(s => {
            s.classList.remove('active', 'prev');
        });
        
        if (slides[n - 1]) {
            slides[n - 1].classList.add('active');
        }
        
        currentSlide = n;
        updateUI();
    }

    function updateUI() {
        // Progress bar
        const progress = (currentSlide / totalSlides) * 100;
        if (progressBar) progressBar.style.width = `${progress}%`;
        
        // Counter
        if (slideCounter) slideCounter.textContent = `${currentSlide} / ${totalSlides}`;
        
        // Button states
        if (prevBtn) prevBtn.style.opacity = currentSlide === 1 ? '0.3' : '1';
        if (nextBtn) nextBtn.style.opacity = currentSlide === totalSlides ? '0.3' : '1';
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen();
        }
    }

    // Init on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
