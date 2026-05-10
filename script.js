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

    saveToHistory(input);

    try {
        // Основной перевод слова
        const transRes = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(input)}&langpair=en|ru`
        );
        const transData = await transRes.json();
        const translated = transData?.responseData?.translatedText || "—";

        // Dictionary API
        const dictRes = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${input}`
        );
        const dictData = await dictRes.json();

        let phonetic = "";
        let partOfSpeech = "";
        let definition = "";
        let example = "";

        if (Array.isArray(dictData)) {
            phonetic = dictData[0]?.phonetic || "";
            partOfSpeech = dictData[0]?.meanings?.[0]?.partOfSpeech || "";
            definition = dictData[0]?.meanings?.[0]?.definitions?.[0]?.definition || "";
            example = dictData[0]?.meanings?.[0]?.definitions?.[0]?.example || "";
        }

        // Перевод значения на русский
        let definitionRu = "";
        if (definition) {
            const defRes = await fetch(
                `https://api.mymemory.translated.net/get?q=${encodeURIComponent(definition)}&langpair=en|ru`
            );
            const defData = await defRes.json();
            definitionRu = defData?.responseData?.translatedText || definition;
        }

        // Перевод примера на русский
        let exampleRu = "";
        if (example) {
            const exRes = await fetch(
                `https://api.mymemory.translated.net/get?q=${encodeURIComponent(example)}&langpair=en|ru`
            );
            const exData = await exRes.json();
            exampleRu = exData?.responseData?.translatedText || example;
        }

        result.innerHTML = `
            <div class="card">
                <h2>${input}</h2>
                <p><strong>Translation:</strong> ${translated}</p>
                <p><strong>Phonetic:</strong> ${phonetic}</p>
                <p><strong>Type:</strong> ${partOfSpeech}</p>
                <p><strong>Meaning:</strong> ${definitionRu}</p>
                ${exampleRu ? `<p><strong>Example:</strong> ${exampleRu}</p>` : ""}
            </div>
        `;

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
