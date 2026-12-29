
// =========================================
// СТРАНИЦЫ КНИГИ
// =========================================

const pages = [
    { src: "images/cover.png", title: "Обложка" },
    { src: "images/dedication.png", title: "Посвящение" },
    { src: "images/chapter1.png", title: "Глава 1" },
    { src: "images/chapter2.png", title: "Глава 2" },
    { src: "images/chapter3.png", title: "Глава 3" },
    { src: "images/chapter4.png", title: "Глава 4" },
    { src: "images/chapter5.png", title: "Глава 5. А где мои подарки?!" },
    { src: "images/chapter6.png", title: "Глава 6. Папа, который исполнял мечты" },
    { src: "images/chapter7.png", title: "Глава 7. Пельмени со вкусом детства" },
    { src: "images/chapter8.png", title: "Глава 8. Вау, какая у тебя крутая мама!" },
    { src: "images/chapter9.png", title: "Глава 9. Мама, в которой столько талантов" },
    { src: "images/chapter10.png", title: "Глава 10. Папа, в душе которого звучит музыка" },
    { src: "images/chapter11.png", title: "Глава 11. Звезда в шоке!" },
    { src: "images/chapter12.png", title: "Глава 12. Лето, которое осталось в сердечке" },
    { src: "images/chapter13.png", title: "Глава 13. И всё-таки вы вместе" },
    { src: "images/chapter14.png", title: "Глава 14. Теперь я понимаю немного больше" },
    { src: "images/chapter15.png", title: "Глава 15. Теперь немного поживите для себя" },
    { src: "images/chapter16.png", title: "Глава 16. Моё главное желание на 2027 год" },
    { src: "images/epilogue.png", title: "Эпилог. Я сама любовь" }
];

// =========================================
// ПОЛУЧАЕМ ЭЛЕМЕНТЫ САЙТА
// =========================================

const welcome = document.getElementById("welcome");
const intro = document.getElementById("intro");
const reader = document.getElementById("reader");
const finalScreen = document.getElementById("final");

const openStory = document.getElementById("openStory");
const startReading = document.getElementById("startReading");

const book = document.getElementById("book");
const leftImage = document.getElementById("leftImage");
const rightImage = document.getElementById("rightImage");
const rightPage = document.getElementById("rightPage");

const prev = document.getElementById("prev");
const next = document.getElementById("next");
const pageNumber = document.getElementById("pageNumber");
const progressBar = document.getElementById("progressBar");

const home = document.getElementById("home");
const restart = document.getElementById("restart");

const contents = document.getElementById("contents");
const contentsModal = document.getElementById("contentsModal");
const contentsList = document.getElementById("contentsList");
const closeContents = document.getElementById("closeContents");

const music = document.getElementById("music");
const musicButton = document.getElementById("musicButton");

const mobileQuery = window.matchMedia("(max-width: 700px)");
const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let currentPage = 0;
let isTurning = false;
let turnTimer;
let musicFade;
let musicDisabled = false;

music.volume = 0.35;

// =========================================
// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// =========================================

function showScreen(screen) {

    [welcome, intro, reader, finalScreen].forEach(item => {
        item.classList.remove("active");
        item.hidden = true;
    });

    screen.hidden = false;
    screen.classList.add("active");

    if (screen !== finalScreen) {
        document.getElementById("heartParticles").replaceChildren();
    }

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

// =========================================
// ФОНОВАЯ МУЗЫКА
// =========================================

function fadeVolume(target, duration = 1500) {

    clearInterval(musicFade);

    const startVolume = music.volume;
    const startTime = performance.now();

    musicFade = setInterval(() => {

        const progress = Math.min(
            (performance.now() - startTime) / duration,
            1
        );

        music.volume = Math.max(0, Math.min(1,
            startVolume + (target - startVolume) * progress
        ));

        if (progress === 1) {
            clearInterval(musicFade);
        }

    }, 40);
}

function updateMusicButton() {

    const playing = !music.paused;

    musicButton.classList.toggle("playing", playing);
    musicButton.classList.toggle("muted", !playing);

    musicButton.textContent = playing ? "♫" : "♪";

    musicButton.title = playing
        ? "Выключить музыку"
        : "Включить музыку";

    musicButton.setAttribute(
        "aria-label",
        musicButton.title
    );

    musicButton.setAttribute(
        "aria-pressed",
        String(playing)
    );
}

async function playMusic() {

    if (musicDisabled || !music.paused) return;

    try {

        music.volume = 0;

        await music.play();

        fadeVolume(0.35, 2500);

    } catch (error) {

        console.log("Не удалось запустить музыку:", error);

    }

    updateMusicButton();
}

musicButton.addEventListener("click", () => {

    if (music.paused) {

        musicDisabled = false;
        playMusic();

    } else {

        musicDisabled = true;
        clearInterval(musicFade);
        music.pause();

    }

    updateMusicButton();
});

music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);
music.addEventListener("error", updateMusicButton);

updateMusicButton();

// =========================================
// ОТКРЫТИЕ ИСТОРИИ И ПИСЬМА
// =========================================

openStory.addEventListener("click", () => {

    playMusic();

    showScreen(intro);

});

startReading.addEventListener("click", () => {

    currentPage = 0;

    showScreen(reader);

    renderPage();

    playMusic();

});

// =========================================
// ОДНА ИЛИ ДВЕ СТРАНИЦЫ
// =========================================

function getPageStep(index = currentPage) {

    // На телефоне показываем одну страницу.

    if (mobileQuery.matches) {
        return 1;
    }

    // Обложка и посвящение показываются отдельно.

    if (index < 2) {
        return 1;
    }

    // Эпилог тоже показывается отдельно.

    if (index >= pages.length - 2) {
        return 1;
    }

    // Остальные главы на компьютере — по две.

    return 2;
}

function getPageStarts() {

    const starts = [];

    for (let i = 0; i < pages.length;) {

        starts.push(i);

        i += getPageStep(i);

    }

    return starts;
}

// =========================================
// ОТОБРАЖЕНИЕ СТРАНИЦ
// =========================================

function renderPage(animate = false) {

    currentPage = Math.max(
        0,
        Math.min(currentPage, pages.length - 1)
    );

    const step = getPageStep();

    leftImage.src = pages[currentPage].src;
    leftImage.alt = pages[currentPage].title;

    const showRight =
        step === 2 &&
        currentPage + 1 < pages.length;

    rightPage.hidden = !showRight;

    book.classList.toggle("single", !showRight);

    if (showRight) {

        rightImage.src = pages[currentPage + 1].src;
        rightImage.alt = pages[currentPage + 1].title;

        pageNumber.textContent =
            `${currentPage + 1}–${currentPage + 2} / ${pages.length}`;

    } else {

        rightImage.removeAttribute("src");

        pageNumber.textContent =
            `${currentPage + 1} / ${pages.length}`;

    }

    prev.disabled = currentPage === 0;

    next.textContent =
        currentPage + step >= pages.length
            ? "Завершить ♡"
            : "Далее →";

    const progress = Math.min(
        (currentPage + step) / pages.length * 100,
        100
    );

    progressBar.style.width = `${progress}%`;

    // Анимация перелистывания.

    clearTimeout(turnTimer);

    book.classList.remove("turning");

    isTurning = false;

    if (animate && !reducedMotion.matches) {

        isTurning = true;

        void book.offsetWidth;

        book.classList.add("turning");

        turnTimer = setTimeout(() => {

            book.classList.remove("turning");

            isTurning = false;

        }, 550);

    }

    // Заранее загружаем следующие изображения.

    for (let i = currentPage + step;
         i < Math.min(currentPage + step + 2, pages.length);
         i++) {

        const image = new Image();

        image.src = pages[i].src;

    }
}

// =========================================
// ПЕРЕЛИСТЫВАНИЕ ВПЕРЁД
// =========================================

function nextPage() {

    if (isTurning || reader.hidden) return;

    const nextIndex = currentPage + getPageStep();

    if (nextIndex >= pages.length) {

        showFinal();

        return;

    }

    currentPage = nextIndex;

    renderPage(true);

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

// =========================================
// ПЕРЕЛИСТЫВАНИЕ НАЗАД
// =========================================

function previousPage() {

    if (isTurning || currentPage === 0 || reader.hidden) return;

    const starts = getPageStarts();

    const previousStarts = starts.filter(
        index => index < currentPage
    );

    currentPage =
        previousStarts[previousStarts.length - 1] ?? 0;

    renderPage(true);

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

prev.addEventListener("click", previousPage);
next.addEventListener("click", nextPage);

// =========================================
// ОГЛАВЛЕНИЕ
// =========================================

pages.forEach((page, index) => {

    const button = document.createElement("button");

    button.className = "contents-item";

    button.textContent = page.title;

    button.addEventListener("click", () => {

        currentPage = index;

        contentsModal.hidden = true;

        renderPage(true);

        contents.focus({ preventScroll: true });

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    });

    contentsList.appendChild(button);

});

function closeContentsMenu() {

    contentsModal.hidden = true;

    contents.focus({ preventScroll: true });

}

contents.addEventListener("click", () => {

    contentsModal.hidden = false;

    closeContents.focus();

});

closeContents.addEventListener(
    "click",
    closeContentsMenu
);

contentsModal.addEventListener("click", event => {

    if (event.target === contentsModal) {

        closeContentsMenu();

    }

});

// =========================================
// УПРАВЛЕНИЕ КЛАВИАТУРОЙ
// =========================================

document.addEventListener("keydown", event => {

    if (event.key === "Escape" && !contentsModal.hidden) {

        closeContentsMenu();

        return;

    }

    if (reader.hidden || !contentsModal.hidden) return;

    if (event.key === "ArrowRight") {

        event.preventDefault();

        nextPage();

    }

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        previousPage();

    }

});

// =========================================
// ПЕРЕЛИСТЫВАНИЕ ПАЛЬЦЕМ НА ТЕЛЕФОНЕ
// =========================================

let touchStartX = 0;
let touchStartY = 0;
let swipeAllowed = false;

book.addEventListener("touchstart", event => {

    swipeAllowed = event.touches.length === 1;

    if (!swipeAllowed) return;

    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;

}, { passive: true });

book.addEventListener("touchmove", event => {

    if (event.touches.length > 1) {
        swipeAllowed = false;
    }

}, { passive: true });

book.addEventListener("touchend", event => {

    if (!swipeAllowed) return;

    swipeAllowed = false;

    if (window.visualViewport &&
        window.visualViewport.scale > 1.05) return;

    const differenceX =
        touchStartX - event.changedTouches[0].clientX;

    const differenceY =
        touchStartY - event.changedTouches[0].clientY;

    if (Math.abs(differenceX) < 70) return;

    if (Math.abs(differenceY) > Math.abs(differenceX)) return;

    if (differenceX > 0) {

        nextPage();

    } else {

        previousPage();

    }

}, { passive: true });

book.addEventListener("touchcancel", () => {
    swipeAllowed = false;
});

// =========================================
// АДАПТАЦИЯ ПОД РАЗМЕР ЭКРАНА
// =========================================

mobileQuery.addEventListener("change", () => {

    if (!reader.hidden) {

        renderPage();

    }

});

// =========================================
// ВОЗВРАЩЕНИЕ НА ГЛАВНУЮ
// =========================================

home.addEventListener("click", () => {

    showScreen(welcome);

    if (!music.paused) {

        fadeVolume(0.35);

    }

});

restart.addEventListener("click", () => {

    currentPage = 0;

    showScreen(reader);

    renderPage();

    if (!music.paused) {

        fadeVolume(0.35);

    }

});

// =========================================
// СОЗДАЁМ ПАДАЮЩИЙ СНЕГ
// =========================================

function createSnow() {

    const snow = document.getElementById("snow");

    snow.replaceChildren();

    if (reducedMotion.matches) return;

    const count = mobileQuery.matches ? 25 : 55;

    const symbols = ["❄", "❅", "❆", "•"];

    for (let i = 0; i < count; i++) {

        const flake = document.createElement("span");

        flake.className = "snowflake";

        flake.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        flake.style.left = `${Math.random() * 100}%`;

        flake.style.fontSize =
            `${5 + Math.random() * 12}px`;

        flake.style.opacity =
            0.2 + Math.random() * 0.6;

        flake.style.animationDuration =
            `${8 + Math.random() * 15}s`;

        flake.style.animationDelay =
            `${-Math.random() * 20}s`;

        snow.appendChild(flake);

    }
}

// =========================================
// ЗОЛОТЫЕ МЕРЦАЮЩИЕ ОГОНЬКИ
// =========================================

function createSparkles() {

    const sparkles = document.getElementById("sparkles");

    sparkles.replaceChildren();

    if (reducedMotion.matches) return;

    const count = mobileQuery.matches ? 25 : 65;

    for (let i = 0; i < count; i++) {

        const sparkle = document.createElement("span");

        sparkle.className = "sparkle";

        sparkle.style.left = `${Math.random() * 100}%`;

        sparkle.style.top = `${Math.random() * 100}%`;

        const size = 2 + Math.random() * 4;

        sparkle.style.width = `${size}px`;

        sparkle.style.height = `${size}px`;

        sparkle.style.animationDuration =
            `${2 + Math.random() * 5}s`;

        sparkle.style.animationDelay =
            `${-Math.random() * 6}s`;

        sparkles.appendChild(sparkle);

    }
}

// =========================================
// ЗОЛОТЫЕ СЕРДЦА В ФИНАЛЕ
// =========================================

function createHearts() {

    const container =
        document.getElementById("heartParticles");

    container.replaceChildren();

    if (reducedMotion.matches) return;

    const count = mobileQuery.matches ? 25 : 45;

    for (let i = 0; i < count; i++) {

        const heart = document.createElement("span");

        heart.className = "floating-heart";

        heart.textContent =
            Math.random() > 0.5 ? "♡" : "♥";

        heart.style.left =
            `${Math.random() * 100}%`;

        heart.style.fontSize =
            `${12 + Math.random() * 28}px`;

        heart.style.animationDuration =
            `${6 + Math.random() * 10}s`;

        heart.style.animationDelay =
            `${-Math.random() * 12}s`;

        container.appendChild(heart);

    }
}

// =========================================
// ФИНАЛ КНИГИ
// =========================================

function showFinal() {

    showScreen(finalScreen);

    createHearts();

    // Музыка становится немного громче.

    if (!music.paused && !musicDisabled) {

        fadeVolume(0.55, 3500);

    }
}

// =========================================
// ЗАПУСК САЙТА
// =========================================

createSnow();
createSparkles();

reducedMotion.addEventListener("change", () => {

    createSnow();
    createSparkles();

    if (!finalScreen.hidden) {
        createHearts();
    }

});

showScreen(welcome);

console.log("Семейная книга готова! ♡");
