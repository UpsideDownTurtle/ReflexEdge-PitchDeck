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
        
        // Hide all slides, then show first
        slides.forEach(s => {
            s.classList.remove('active', 'prev');
            s.style.cssText = '';
        });
        slides[0].classList.add('active');
        updateUI();
        bindEvents();
        
        // Hide keyboard hint after first interaction
        setTimeout(() => {
            if (keyboardHint) keyboardHint.classList.add('hidden');
        }, 5000);
    }

    function bindEvents() {
        document.addEventListener('keydown', handleKeydown);
        document.addEventListener('touchstart', handleTouchStart, { passive: true });
        document.addEventListener('touchend', handleTouchEnd, { passive: true });
        document.addEventListener('click', handleClick);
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
        wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 800);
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

        // 1) Immediately strip all inline styles and classes from both slides
        oldSlide.style.cssText = '';
        newSlide.style.cssText = '';
        oldSlide.classList.remove('active', 'prev');
        newSlide.classList.remove('active', 'prev');

        // 2) Position the old slide to exit: disable transition, set exit position
        oldSlide.style.transition = 'none';
        oldSlide.style.opacity = '1';
        oldSlide.style.transform = 'translateX(0)';
        oldSlide.style.pointerEvents = 'none';

        // 3) Position the new slide offscreen: disable transition, set entry position
        newSlide.style.transition = 'none';
        newSlide.style.opacity = '0';
        newSlide.style.transform = goingForward ? 'translateX(60px)' : 'translateX(-60px)';
        newSlide.style.pointerEvents = 'none';

        // Force a synchronous layout so the browser registers the positions
        void newSlide.offsetWidth;
        void oldSlide.offsetWidth;

        // 4) On next frame, animate both slides
        requestAnimationFrame(() => {
            // Re-enable transitions
            const transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            oldSlide.style.transition = transition;
            newSlide.style.transition = transition;

            // Animate old slide out
            oldSlide.style.opacity = '0';
            oldSlide.style.transform = goingForward ? 'translateX(-60px)' : 'translateX(60px)';

            // Animate new slide in
            newSlide.style.opacity = '1';
            newSlide.style.transform = 'translateX(0)';
            newSlide.style.pointerEvents = 'all';
        });

        // 5) After transition ends, clean up inline styles and set class
        setTimeout(() => {
            oldSlide.style.cssText = '';
            oldSlide.classList.remove('active', 'prev');

            newSlide.style.cssText = '';
            newSlide.classList.add('active');

            isTransitioning = false;
        }, 550);

        currentSlide = n;
        updateUI();
    }

    function updateUI() {
        const progress = (currentSlide / totalSlides) * 100;
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (slideCounter) slideCounter.textContent = `${currentSlide} / ${totalSlides}`;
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

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
