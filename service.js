// Scroll animation for service cards
window.addEventListener('scroll', () => {
    const cards = document.querySelectorAll('.animate-card');
    const windowHeight = window.innerHeight;

    cards.forEach(card => {
        const cardTop = card.getBoundingClientRect().top;
        if (cardTop < windowHeight - 100) {
            card.style.animation = "fadeInUp 1s forwards";
        }
    });
});
