document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. ИНТЕРАКТИВНЫЙ НЕОНОВЫЙ КУРСОР
    // ==========================================
    const dot = document.querySelector(".custom-cursor-dot");
    const outline = document.querySelector(".custom-cursor-outline");

    if (dot && outline && window.innerWidth > 768) {
        // Показываем курсор при движении мыши
        document.addEventListener("mousemove", (e) => {
            dot.style.opacity = "1";
            outline.style.opacity = "1";
            
            // Точечный курсор следует мгновенно
            dot.style.left = `${e.clientX}px`;
            dot.style.top = `${e.clientY}px`;
            
            // Внешний контур следует с легкой задержкой (плавный эффект)
            outline.animate({
                left: `${e.clientX}px`,
                top: `${e.clientY}px`
            }, { duration: 250, fill: "forwards" });
        });

        document.addEventListener("mouseleave", () => {
            dot.style.opacity = "0";
            outline.style.opacity = "0";
        });
    }

    // ==========================================
    // 2. ДИНАМИЧЕСКИЙ СЛУШАТЕЛЬ СКРОЛЛА (REVEAL)
    // ==========================================
    const revealTargets = document.querySelectorAll(".scroll-reveal");

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("scroll-reveal-active");
                observer.unobserve(entry.target); // Оптимизация: анимируем только один раз
            }
        });
    }, {
        root: null,
        threshold: 0.12, // Срабатывает, когда 12% блока вошло в экран
        rootMargin: "0px"
    });

    revealTargets.forEach(target => revealObserver.observe(target));

    // ==========================================
    // 3. СИСТЕМА ФИЛЬТРАЦИИ КЕЙСОВ ПОРТФОЛИО
    // ==========================================
    const filterButtons = document.querySelectorAll(".filter-btn");
    const portfolioCards = document.querySelectorAll(".portfolio-item-card");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            // Переключаем активный класс на кнопках
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            const filterValue = button.getAttribute("data-filter");

            portfolioCards.forEach(card => {
                const cardCategory = card.getAttribute("data-category");
                
                if (filterValue === "all" || cardCategory === filterValue) {
                    card.classList.remove("hide");
                } else {
                    card.classList.add("hide");
                }
            });
        });
    });

    // ==========================================
    // 4. ИНЖЕНЕРНЫЙ МОДУЛЬ ОТПРАВКИ ФОРМЫ В TELEGRAM
    // ==========================================
    const feedbackForm = document.getElementById("portfolio-interactive-form");
    const successUI = document.getElementById("form-success-state");
    const submitButton = document.getElementById("form-submit-trigger");
    const spinner = submitButton.querySelector(".spinner");
    const btnText = submitButton.querySelector(".btn-text");

    if (feedbackForm) {
        feedbackForm.addEventListener("submit", async (e) => {
            e.preventDefault(); // Полная блокировка дефолтного поведения браузера

            // Визуальный индикатор отправки пакетов данных
            btnText.textContent = "Установка соединения с API...";
            spinner.classList.remove("hidden");
            submitButton.style.pointerEvents = "none";

            // Сбор данных и валидация
            const clientPayload = {
                name: document.getElementById("client_name").value.trim(),
                contact: document.getElementById("client_contact").value.trim(),
                task: document.getElementById("client_task").value.trim()
            };

            // --- НАСТРОЙКИ TELEGRAM API ---
            // Впиши свои данные бота сюда, чтобы форма стала абсолютно рабочей:
            const BOT_TOKEN = "СЮДА_ВСТАВЬ_ТОКЕН_БОТА"; 
            const CHAT_ID = "СЮДА_ВСТАВЬ_СВОЙ_ЦИФРОВОЙ_ID"; 

            // Структурирование текста сообщения для идеального парсинга внутри мессенджера
            const messageTemplate = `
🚀 Новый лид с Портфолио!
──────────────────
👤 Клиент: ${clientPayload.name}
📞 Контакт: ${clientPayload.contact}
📝 ТЗ/Задача: ${clientPayload.task}
──────────────────
⚙️ Метод: Async API POST
            `.trim();

            try {
                // Выполняем асинхронный fetch-запрос к шлюзу Telegram
                const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        chat_id: CHAT_ID,
                        text: messageTemplate,
                        parse_mode: "Markdown" // Красивая разметка текста
                    })
                });

                if (response.ok) {
                    // Анимация успешного перехода состояний UI
                    feedbackForm.style.opacity = "0";
                    setTimeout(() => {
                        feedbackForm.classList.add("hidden-state");
                        successUI.classList.remove("hidden-state");
                    }, 300);
                } else {
                    throw new Error("API Server error response");
                }

            } catch (error) {
                // Обработка ошибок в случае сбоя сети
                console.error("Критический сбой отправки формы:", error);
                btnText.textContent = "Ошибка. Повторить попытку?";
                spinner.classList.add("hidden");
                submitButton.style.pointerEvents = "auto";
                submitButton.style.background = "#ef4444"; // Красный цвет при сбое
            }
        });
    }
});
