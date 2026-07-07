const config = window.profileConfig || {};

const enterScreen = document.getElementById("enter-screen");
const main = document.getElementById("main");
const typingText = document.getElementById("typing-text");
const music = document.getElementById("music");
const musicToggle = document.getElementById("music-toggle");
const songTitle = document.getElementById("song-title");
const nameEl = document.getElementById("name");
const usernameEl = document.getElementById("username");
const avatarEl = document.getElementById("avatar");
const backgroundCharacter = document.getElementById("background-character");
const extraLinks = document.getElementById("extra-links");

const root = document.documentElement;

if (config.accent) root.style.setProperty("--accent", config.accent);
if (config.title) document.title = config.title;

nameEl.textContent = config.name || "Your Name";
usernameEl.textContent = config.username || "@username";

avatarEl.src = config.avatar || "assets/profile.png";
avatarEl.onerror = () => {
    avatarEl.src = "assets/profile.png";
};

backgroundCharacter.src = config.backgroundCharacter || "assets/background.png";
backgroundCharacter.onerror = () => {
    backgroundCharacter.src = "assets/background.png";
};

music.src = config.music || "";
songTitle.textContent = config.songTitle || "Now Playing";

const phrases = Array.isArray(config.bioPhrases) && config.bioPhrases.length
    ? config.bioPhrases
    : ["Web Developer"];

let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
    const current = phrases[phraseIndex];
    typingText.textContent = deleting
        ? current.substring(0, charIndex--)
        : current.substring(0, charIndex++);

    if (!deleting && charIndex > current.length) {
        deleting = true;
        setTimeout(typeEffect, 1200);
        return;
    }

    if (deleting && charIndex < 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        charIndex = 0;
    }

    setTimeout(typeEffect, deleting ? 60 : 100);
}

(config.socials || []).forEach((item) => {
    const el = document.getElementById(item.id);
    if (!el) return;
    el.href = item.url || "#";

    const leftSpan = el.querySelector(".left span");
    const icon = el.querySelector(".left i");
    if (leftSpan) leftSpan.textContent = item.label || leftSpan.textContent;
    if (icon && item.icon) {
        icon.className = item.icon;
    }
});

extraLinks.innerHTML = "";
(config.extraLinks || []).forEach((item) => {
    const a = document.createElement("a");
    a.className = "social-btn";
    a.href = item.url || "#";
    a.target = "_blank";
    a.innerHTML = `
        <div class="left">
            <i class="${item.icon || "fas fa-link"}"></i>
            <span>${item.label || "Link"}</span>
        </div>
        <i class="fas fa-arrow-up-right-from-square"></i>
    `;
    extraLinks.appendChild(a);
});

document.addEventListener("click", () => {
    enterScreen.classList.add("hidden");
    main.style.display = "flex";
}, { once: true });

musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!music.src) return;

    if (music.paused) {
        music.play();
        musicToggle.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
        music.pause();
        musicToggle.innerHTML = '<i class="fas fa-play"></i>';
    }
});

typeEffect();