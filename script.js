let darkMode = localStorage.getItem("theme") || "light";
let currentLang = localStorage.getItem("lang") || "en";

// ================= THEME =================

function applyTheme() {
    if (darkMode === "dark") {
        document.body.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
    }
}

function toggleTheme() {
    darkMode = darkMode === "light" ? "dark" : "light";
    localStorage.setItem("theme", darkMode);
    applyTheme();
}

// ================= LANGUAGE =================

function applyLanguage() {
    document.querySelectorAll("[data-en]").forEach(el => {
        const text = el.getAttribute(`data-${currentLang}`);
        if (text) el.innerText = text;
    });

    const input = document.getElementById("searchInput");
    if (input) {
        input.placeholder = currentLang === "en"
            ? "Search a word..."
            : "Введите слово...";
    }
}

function toggleLanguage() {
    currentLang = currentLang === "en" ? "ru" : "en";
    localStorage.setItem("lang", currentLang);
    applyLanguage();
}

// ================= SEARCH HISTORY =================

function saveToHistory(word) {
    let history = JSON.parse(localStorage.getItem("history")) || [];

    history.unshift(word);

    // Убираем дубликаты
    history = [...new Set(history)];

    // Максимум 10 слов
    if (history.length > 10) {
        history = history.slice(0, 10);
    }

    localStorage.setItem("history", JSON.stringify(history));
}

function loadHistory() {
    const list = document.getElementById("historyList");

    if (!list) return;

    let history = JSON.parse(localStorage.getItem("history")) || [];

    if (history.length === 0) {
        list.innerHTML = "<p>No history yet</p>";
        return;
    }

    list.innerHTML = history.map(word =>
        `<div class="card">${word}</div>`
    ).join("");
}

// ================= SEARCH SUGGESTIONS =================

const inputEl = document.getElementById("searchInput");

const wordList = [
    "apple", "book", "house", "water", "computer",
    "friend", "school", "phone", "food", "time",
    "hello", "dog", "cat"
];

if (inputEl) {
    const suggestionsBox = document.createElement("div");
    suggestionsBox.style.background = "white";
    suggestionsBox.style.border = "none";
    suggestionsBox.style.position = "absolute";
    suggestionsBox.style.zIndex = "1000";
    suggestionsBox.style.width = inputEl.offsetWidth + "px";

    inputEl.parentNode.style.position = "relative";
    inputEl.parentNode.appendChild(suggestionsBox);

    inputEl.addEventListener("input", function () {
        const value = this.value.toLowerCase();
        suggestionsBox.innerHTML = "";

        if (!value) return;

        const matches = wordList
            .filter(w => w.startsWith(value))
            .slice(0, 5);

        suggestionsBox.style.border =
            matches.length ? "1px solid #ccc" : "none";

        matches.forEach(word => {
            const div = document.createElement("div");
            div.textContent = word;
            div.style.padding = "8px";
            div.style.cursor = "pointer";

            div.onclick = () => {
                inputEl.value = word;
                suggestionsBox.innerHTML = "";
                suggestionsBox.style.border = "none";
            };

            suggestionsBox.appendChild(div);
        });
    });

    document.addEventListener("click", (e) => {
        if (e.target !== inputEl) {
            suggestionsBox.innerHTML = "";
            suggestionsBox.style.border = "none";
        }
    });
}

// ================= API TRANSLATE =================

async function searchWord() {
    const input = document.getElementById("searchInput")?.value.trim();
    const result = document.getElementById("result");

    if (!result) return;

    if (!input) {
        result.innerHTML = currentLang === "en"
            ? "Enter a word"
            : "Введите слово";
        return;
    }

    // Сохраняем в историю
    saveToHistory(input);

    try {
        const res = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input)}&langpair=en|ru`
        );

        const data = await res.json();
        const translated = data?.responseData?.translatedText;

        result.innerHTML = translated
            ? `<b>${input}</b> — ${translated}`
            : (currentLang === "en" ? "Not found" : "Не найдено");

    } catch {
        result.innerHTML = currentLang === "en"
            ? "Error"
            : "Ошибка";
    }
}

// ================= LOAD PAGE =================

window.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    applyLanguage();
    loadHistory();
});