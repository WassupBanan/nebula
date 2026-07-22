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
const avatarUpload = document.getElementById("avatar-upload");
const resetAvatar = document.getElementById("reset-avatar");

const root = document.documentElement;
const savedAvatar = localStorage.getItem("customProfilePicture");

if (config.accent) {
    root.style.setProperty("--accent", config.accent);
}

if (config.title) {
    document.title = config.title;
}

if (nameEl) {
    nameEl.textContent = config.name || "Your Name";
}

if (usernameEl) {
    usernameEl.textContent = config.username || "@username";
}

if (avatarEl) {
    avatarEl.src = savedAvatar || config.avatar || "assets/profile.png";

    avatarEl.onerror = () => {
        avatarEl.src = "assets/profile.png";
    };
}

if (savedAvatar && resetAvatar) {
    resetAvatar.style.display = "block";
}

if (backgroundCharacter) {
    backgroundCharacter.src =
        config.backgroundCharacter || "assets/background.png";

    backgroundCharacter.onerror = () => {
        backgroundCharacter.src = "assets/background.png";
    };
}

if (music) {
    music.src = config.music || "";
}

if (songTitle) {
    songTitle.textContent = config.songTitle || "Now Playing";
}

const phrases = Array.isArray(config.bioPhrases) && config.bioPhrases.length
    ? config.bioPhrases
    : ["Web Developer"];

let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
    if (!typingText) return;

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

if (avatarUpload) {
    avatarUpload.addEventListener("change", (event) => {
        const file = event.target.files[0];

        if (!file || !file.type.startsWith("image/")) {
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            if (avatarEl) {
                avatarEl.src = reader.result;
            }

            localStorage.setItem("customProfilePicture", reader.result);

            if (resetAvatar) {
                resetAvatar.style.display = "block";
            }
        };

        reader.readAsDataURL(file);
    });
}

if (resetAvatar) {
    resetAvatar.addEventListener("click", (event) => {
        event.stopPropagation();

        localStorage.removeItem("customProfilePicture");

        if (avatarEl) {
            avatarEl.src = config.avatar || "assets/profile.png";
        }

        if (avatarUpload) {
            avatarUpload.value = "";
        }

        resetAvatar.style.display = "none";
    });
}

(config.socials || []).forEach((item) => {
    const element = document.getElementById(item.id);

    if (!element) return;

    element.href = item.url || "#";

    const label = element.querySelector(".left span");
    const icon = element.querySelector(".left i");

    if (label) {
        label.textContent = item.label || label.textContent;
    }

    if (icon && item.icon) {
        icon.className = item.icon;
    }
});

if (extraLinks) {
    extraLinks.innerHTML = "";

    (config.extraLinks || []).forEach((item) => {
        const link = document.createElement("a");

        link.className = "social-btn";
        link.href = item.url || "#";
        link.target = "_blank";

        link.innerHTML = `
            <div class="left">
                <i class="${item.icon || "fas fa-link"}"></i>
                <span>${item.label || "Link"}</span>
            </div>
            <i class="fas fa-arrow-up-right-from-square"></i>
        `;

        extraLinks.appendChild(link);
    });
}

if (enterScreen && main) {
    document.addEventListener("click", () => {
        enterScreen.classList.add("hidden");
        main.style.display = "flex";
    }, { once: true });
}

if (musicToggle && music) {
    musicToggle.addEventListener("click", (event) => {
        event.stopPropagation();

        if (!music.src) return;

        if (music.paused) {
            music.play();
            musicToggle.innerHTML = '<i class="fas fa-pause"></i>';
        } else {
            music.pause();
            musicToggle.innerHTML = '<i class="fas fa-play"></i>';
        }
    });
}

typeEffect();
