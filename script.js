/**
 * Pariwar Estate PVT LTD Website Prototype Javascript
 * Interactive controls for filters, mobile drawer, property lightbox, and lead form.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Header Navigation Scroll Trigger ---
    const mainNav = document.getElementById('main-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainNav.classList.add('scrolled');
        } else {
            mainNav.classList.remove('scrolled');
        }
    });

    // --- Mobile Hamburger Menu Drawer ---
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileDrawerOverlay = document.getElementById('mobile-drawer-overlay');
    const drawerClose = document.getElementById('drawer-close');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    const openDrawer = () => {
        mobileDrawer.classList.add('active');
        mobileDrawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
        mobileDrawer.classList.remove('active');
        mobileDrawerOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    mobileMenuToggle.addEventListener('click', openDrawer);
    drawerClose.addEventListener('click', closeDrawer);
    mobileDrawerOverlay.addEventListener('click', closeDrawer);
    drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));

    // --- Image Carousel / Slider System ---
    const sliderContainer = document.getElementById('property-slider');
    const sliderTrack = document.getElementById('slider-track');
    
    // 1. Dynamic API Image Injection (Unsplash / LoremFlickr)
    if (sliderTrack) {
        let slidesHTML = '';
        const totalDynamicSlides = 6;
        for (let i = 1; i <= totalDynamicSlides; i++) {
            // Generate a random cache-busting lock to ensure a fresh set of images on every reload
            const randomLock = Math.floor(Math.random() * 10000);
            // Fetch dynamic images themed around luxury interior/real estate
            const imageUrl = `https://loremflickr.com/800/450/luxury,interior,realestate?lock=${randomLock}`;
            
            slidesHTML += `
                <div class="property-slide" data-title="Exclusive Listing ${i}" data-interest="Premium Property">
                    <div class="property-media">
                        <img class="property-img" loading="lazy" alt="Luxury Real Estate" src="${imageUrl}"/>
                        <div class="property-hover-icon">
                            <span class="material-symbols-outlined">add</span>
                        </div>
                    </div>
                </div>
            `;
        }
        sliderTrack.innerHTML = slidesHTML;
    }

    const slides = document.querySelectorAll('.property-slide');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');

    if (sliderTrack && slides.length > 0) {
        let currentIndex = 0;
        let slideWidth = 0;
        const totalSlides = slides.length;
        
        // Autoplay settings
        let autoPlayInterval;
        const autoPlayDelay = 3500;
        
        // Touch variables
        let isDragging = false;
        let wasDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID = 0;

        const updateSliderPosition = (smooth = true) => {
            const gap = parseInt(window.getComputedStyle(sliderTrack).gap || 32);
            slideWidth = slides[0].offsetWidth + gap;
            
            sliderTrack.style.transition = smooth ? 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
            
            // Calculate max index to avoid sliding past the end on desktop
            const containerWidth = sliderContainer.offsetWidth;
            const maxVisibleSlides = Math.floor(containerWidth / slideWidth) || 1;
            const maxIndex = Math.max(0, totalSlides - maxVisibleSlides);
            
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;
            
            const offset = -(currentIndex * slideWidth);
            sliderTrack.style.transform = `translateX(${offset}px)`;
            currentTranslate = offset;
            prevTranslate = currentTranslate;
        };

        const slideNext = () => {
            const containerWidth = sliderContainer.offsetWidth;
            const maxVisibleSlides = Math.floor(containerWidth / slideWidth) || 1;
            const maxIndex = Math.max(0, totalSlides - maxVisibleSlides);

            if (currentIndex < maxIndex) {
                currentIndex++;
            } else {
                currentIndex = 0; // Loop back to start
            }
            updateSliderPosition();
        };

        const slidePrev = () => {
            const containerWidth = sliderContainer.offsetWidth;
            const maxVisibleSlides = Math.floor(containerWidth / slideWidth) || 1;
            const maxIndex = Math.max(0, totalSlides - maxVisibleSlides);

            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = maxIndex; // Loop to end
            }
            updateSliderPosition();
        };

        // Event Listeners for Arrows
        if (nextBtn) nextBtn.addEventListener('click', () => {
            slideNext();
            resetAutoPlay();
        });
        if (prevBtn) prevBtn.addEventListener('click', () => {
            slidePrev();
            resetAutoPlay();
        });

        // Touch / Drag events
        sliderTrack.addEventListener('touchstart', touchStart, {passive: true});
        sliderTrack.addEventListener('touchend', touchEnd);
        sliderTrack.addEventListener('touchmove', touchMove, {passive: true});
        
        sliderTrack.addEventListener('mousedown', touchStart);
        sliderTrack.addEventListener('mouseup', touchEnd);
        sliderTrack.addEventListener('mouseleave', () => { if (isDragging) touchEnd() });
        sliderTrack.addEventListener('mousemove', touchMove);

        // Prevent default image drag
        slides.forEach(slide => {
            const img = slide.querySelector('img');
            if (img) img.addEventListener('dragstart', (e) => e.preventDefault());
        });

        function touchStart(event) {
            isDragging = true;
            wasDragging = false;
            startPos = getPositionX(event);
            animationID = requestAnimationFrame(animation);
            sliderTrack.style.cursor = 'grabbing';
            clearInterval(autoPlayInterval); // pause autoplay
        }

        function touchMove(event) {
            if (isDragging) {
                const currentPosition = getPositionX(event);
                currentTranslate = prevTranslate + currentPosition - startPos;
                if (Math.abs(currentPosition - startPos) > 10) {
                    wasDragging = true; // threshold to prevent click if dragged
                }
            }
        }

        function touchEnd() {
            isDragging = false;
            cancelAnimationFrame(animationID);
            sliderTrack.style.cursor = 'grab';
            
            const movedBy = currentTranslate - prevTranslate;
            
            // threshold to snap
            if (movedBy < -100) slideNext();
            else if (movedBy > 100) slidePrev();
            else updateSliderPosition(); // snap back
            
            startAutoPlay(); // resume
        }

        function getPositionX(event) {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        }

        function animation() {
            sliderTrack.style.transform = `translateX(${currentTranslate}px)`;
            if (isDragging) requestAnimationFrame(animation);
        }

        // Window resize handling
        window.addEventListener('resize', () => updateSliderPosition(false));

        // Autoplay logic (Right to Left motion visually)
        const startAutoPlay = () => {
            autoPlayInterval = setInterval(slideNext, autoPlayDelay);
        };
        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        // Init
        setTimeout(() => {
            updateSliderPosition(false);
            startAutoPlay();
        }, 100);

        // --- Direct Inquiry / Contact Form Redirect on Property Click ---
        slides.forEach(card => {
            card.addEventListener('click', (e) => {
                if (wasDragging) {
                    e.preventDefault();
                    return; // Don't trigger click if it was a drag gesture
                }
                
                const title = card.getAttribute('data-title');
                const interest = card.getAttribute('data-interest');
                
                // Smoothly scroll to contact form section
                const contactSection = document.getElementById('contact');
                if(contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
                
                // Pre-select interest dropdown
                const interestSelect = document.getElementById('interest');
                if (interestSelect && interest) {
                    interestSelect.value = interest;
                }
                
                // Pre-populate inquiry message
                const messageTextarea = document.getElementById('message');
                if (messageTextarea && title) {
                    messageTextarea.value = `Hi, I am interested in inquiring about the '${title}' in Greater Noida. Please share more specifications, pricing, and availability details.`;
                }
                
                // Focus on Full Name input after scroll finishes
                setTimeout(() => {
                    const nameInput = document.getElementById('name');
                    if (nameInput) {
                        nameInput.focus();
                    }
                }, 800);
            });
        });
    }

    // --- Lead Form Submission Modal ---
    const consultationForm = document.getElementById('consultation-form');
    const successModal = document.getElementById('success-modal');
    const successClose = document.getElementById('success-close');
    const successOverlay = document.getElementById('success-overlay');
    const successBtn = document.getElementById('success-btn');
    const successPhone = document.getElementById('success-phone');
    const successInterest = document.getElementById('success-interest');

    consultationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = consultationForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending... <span class="material-symbols-outlined" style="animation: spin 1s linear infinite; font-size: 1.2rem; vertical-align: middle;">sync</span>';

        // Fetch user inputs
        const nameVal = document.getElementById('name').value;
        const phoneVal = document.getElementById('phone').value;
        const emailVal = document.getElementById('email').value;
        const interestVal = document.getElementById('interest').value;
        const messageVal = document.getElementById('message').value;

        try {
            const botToken = '8791468876:AAFrVf2lp6x4qwUu85aEH1paQRuHkffPz6E';
            const chatId = '1056815332';
            
            const telegramMessage = `📩 New Consultation Request - Pariwar Estate
------------------------------------------
👤 Name: ${nameVal || 'N/A'}
📞 Phone: ${phoneVal || 'N/A'}
📧 Email: ${emailVal || 'N/A'}
🏠 Interest: ${interestVal || 'N/A'}
📝 Message: ${messageVal || 'N/A'}
------------------------------------------`;

            const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
            
            const response = await fetch(telegramUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: telegramMessage
                })
            });

            if (!response.ok) {
                throw new Error('Failed to send message to Telegram.');
            }

            // Customise fields inside success modal
            if(successPhone) successPhone.textContent = phoneVal;
            if(successInterest) successInterest.textContent = interestVal;

            // Show Success Modal
            if(successModal) {
                successModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }

            // Reset Form
            consultationForm.reset();
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Sorry, there was an issue sending your inquiry. Please try again later.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    const closeSuccessModal = () => {
        successModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    successClose.addEventListener('click', closeSuccessModal);
    successOverlay.addEventListener('click', closeSuccessModal);
    successBtn.addEventListener('click', closeSuccessModal);

    // --- Dynamic Navigation Active Link Tracing on Scroll ---
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset navigation height
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}` || 
                (currentSectionId === '' && link.getAttribute('href') === '#')) {
                link.classList.add('active');
            }
        });
    });

});
