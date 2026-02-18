// Show/hide extra content with animation
const learnMoreBtn = document.getElementById('learnMoreBtn');
const extraContent = document.getElementById('extraContent');

learnMoreBtn.addEventListener('click', () => {
    if (extraContent.style.display === "block") {
        extraContent.style.display = "none";
        learnMoreBtn.textContent = "Learn More";
    } else {
        extraContent.style.display = "block";
        extraContent.style.animation = "fadeIn 1s forwards";
        learnMoreBtn.textContent = "Show Less";
    }
});

// Scroll animation for content
window.addEventListener('scroll', () => {
    const elements = document.querySelectorAll('.animate-title, .animate-text, .animate-btn, .animate-image');
    const windowHeight = window.innerHeight;

    elements.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        if (elementTop < windowHeight - 100) {
            el.style.opacity = 1;
        }
    });
});
