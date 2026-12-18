document.body.classList.add("is-loading");
window.setTimeout(() => document.body.classList.remove("is-loading"), 280);

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.addEventListener("click", event => {
        if (event.target.closest("a")) {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navLinks.classList.contains("open")) {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.focus();
        }
    });
}
const soundToggle = document.querySelector(".sound-toggle");
if (soundToggle) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
        soundToggle.disabled = true;
        soundToggle.textContent = "SFX N/A";
        soundToggle.setAttribute("aria-label", "8-bit sound effects are unavailable in this browser");
    } else {
        const soundPreferenceKey = "kent-garban-sfx-enabled";
        let soundEnabled = false;
        let audioContext;
        try {
            soundEnabled = window.localStorage.getItem(soundPreferenceKey) === "true";
        } catch (error) {
            console.warn("Could not read the sound preference:", error);
        }

        const updateSoundToggle = () => {
            soundToggle.setAttribute("aria-pressed", String(soundEnabled));
            soundToggle.setAttribute("aria-label", `${soundEnabled ? "Disable" : "Enable"} 8-bit sound effects`);
            soundToggle.textContent = soundEnabled ? "SFX ON" : "SFX OFF";
            soundToggle.removeAttribute("title");
        };
        const play8BitTone = async () => {
            if (!soundEnabled) return;
            try {
                audioContext = audioContext || new AudioContextConstructor();
                if (audioContext.state === "suspended") await audioContext.resume();

                const oscillator = audioContext.createOscillator();
                const gain = audioContext.createGain();
                const now = audioContext.currentTime;
                oscillator.type = "square";
                oscillator.frequency.setValueAtTime(740, now);
                oscillator.frequency.exponentialRampToValueAtTime(370, now + .12);
                gain.gain.setValueAtTime(.1, now);
                gain.gain.exponentialRampToValueAtTime(.001, now + .14);
                oscillator.connect(gain);
                gain.connect(audioContext.destination);
                oscillator.start(now);
                oscillator.stop(now + .14);
            } catch (error) {
                console.error("Could not play the 8-bit sound effect:", error);
                soundToggle.title = "Sound playback failed. Try toggling sound off and on again.";
            }
        };

        updateSoundToggle();
        soundToggle.addEventListener("click", () => {
            soundEnabled = !soundEnabled;
            try {
                window.localStorage.setItem(soundPreferenceKey, String(soundEnabled));
            } catch (error) {
                console.warn("Could not save the sound preference:", error);
            }
            updateSoundToggle();
            void play8BitTone();
        });
        const playForInteraction = event => {
            if (soundEnabled && !event.target.closest(".sound-toggle") && event.target.closest("a, button, summary, input, select, textarea")) {
                void play8BitTone();
            }
        };
        document.addEventListener("pointerdown", playForInteraction);
        document.addEventListener("click", event => {
            if (event.detail === 0) playForInteraction(event);
        });
    }
}

const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 })
    : null;

document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("visible");
});

const skillFills = document.querySelectorAll(".stat-fill[data-level]");
if (skillFills.length) {
    const fillSkill = fill => {
        const level = Number(fill.dataset.level);
        if (Number.isFinite(level) && level >= 0 && level <= 100) {
            fill.style.width = `${level}%`;
        }
    };

    if ("IntersectionObserver" in window) {
        const skillObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const fill = entry.target.querySelector(".stat-fill");
                    if (fill) fillSkill(fill);
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        skillFills.forEach(fill => {
            const card = fill.closest(".skill-card");
            if (card) skillObserver.observe(card);
            else fillSkill(fill);
        });
    } else {
        skillFills.forEach(fillSkill);
    }
}

const filterButtons = document.querySelectorAll(".filter");
if (filterButtons.length) {
    const filterTimers = new WeakMap();
    const filterResults = document.querySelector(".filter-results");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(item => {
                const active = item === button;
                item.classList.toggle("active", active);
                item.setAttribute("aria-pressed", String(active));
            });

            const filter = button.dataset.filter;
            let visibleCount = 0;
            projectCards.forEach(card => {
                const categories = (card.dataset.category || "").split(/\s+/);
                const shouldShow = filter === "all" || categories.includes(filter);
                const pendingTimer = filterTimers.get(card);
                if (pendingTimer) window.clearTimeout(pendingTimer);

                if (shouldShow) {
                    visibleCount++;
                    card.hidden = false;
                    card.inert = false;
                    card.setAttribute("aria-hidden", "false");
                    card.classList.add("filtering-out");
                    requestAnimationFrame(() => card.classList.remove("filtering-out"));
                } else if (!card.hidden) {
                    card.inert = true;
                    card.setAttribute("aria-hidden", "true");
                    card.classList.add("filtering-out");
                    const timer = window.setTimeout(() => {
                        if (card.classList.contains("filtering-out")) card.hidden = true;
                    }, 220);
                    filterTimers.set(card, timer);
                }
            });

            if (filterResults) filterResults.textContent = `${visibleCount} activities shown`;
        });
    });
}
