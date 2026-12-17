
// ======================================
// THE EYE OF AGAMOTTO
// PHASE 8, 9 & 10 — COMPLETE SCRIPT
// ======================================


// ======================================
// ELEMENTS
// ======================================

const eye = document.getElementById("eyeContainer");

const statusText = document.getElementById("status");
const instruction = document.getElementById("instruction");

const dashboard = document.getElementById("mysticDashboard");

const quoteText = document.getElementById("quote");
const quoteAuthor = document.getElementById("quoteAuthor");
const newQuoteButton = document.getElementById("newQuoteButton");

const clock = document.getElementById("liveClock");
const dateDisplay = document.getElementById("liveDate");

const timeModeButton = document.getElementById("timeModeButton");

const music = document.getElementById("backgroundMusic");
const particlesContainer = document.getElementById("particles");

const energyParticles = document.getElementById("energyParticles");


// ======================================
// QUOTE DATABASE
// ======================================

const quotes = [
    {
        text: "The future is shaped by the choices we make in the present.",
        author: "THE KEEPER OF TIME"
    },
    {
        text: "Even the smallest moment can change the course of eternity.",
        author: "THE ANCIENT ONE"
    },
    {
        text: "Wisdom begins when certainty ends.",
        author: "THE MYSTIC"
    },
    {
        text: "Time does not wait for those who fear to begin.",
        author: "THE KEEPER OF TIME"
    },
    {
        text: "Look beyond what your eyes can see.",
        author: "THE SORCERER"
    },
    {
        text: "The universe is vast, but the power to change begins within.",
        author: "THE ANCIENT ONE"
    },
    {
        text: "Every ending carries the possibility of a beginning.",
        author: "THE KEEPER OF TIME"
    },
    {
        text: "Knowledge opens doors that strength alone cannot.",
        author: "THE MYSTIC"
    },
    {
        text: "What you choose today echoes into tomorrow.",
        author: "THE SORCERER"
    },
    {
        text: "Master your moments before they master you.",
        author: "THE ANCIENT ONE"
    }
];


// ======================================
// DAILY QUOTE
// ======================================

function getDailyQuote() {

    const today = new Date();

    const dateKey =
        today.getFullYear() +
        "-" +
        (today.getMonth() + 1) +
        "-" +
        today.getDate();

    let seed = 0;

    for (let i = 0; i < dateKey.length; i++) {

        seed = (
            seed * 31 +
            dateKey.charCodeAt(i)
        ) >>> 0;

    }

    const selectedQuote = quotes[seed % quotes.length];

    if (quoteText) {
        quoteText.textContent = `"${selectedQuote.text}"`;
    }

    if (quoteAuthor) {
        quoteAuthor.textContent = `— ${selectedQuote.author}`;
    }

}

getDailyQuote();


// ======================================
// LIVE CLOCK AND DATE
// ======================================

function updateClock() {

    const now = new Date();

    if (clock) {
        clock.textContent = now.toLocaleTimeString(
            "en-IN",
            {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );
    }

    if (dateDisplay) {
        dateDisplay.textContent = now.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

}

updateClock();

setInterval(updateClock, 1000);


// ======================================
// PHASE 10 — MYSTIC AUDIO
// ======================================

let mysticAudioContext = null;

async function playMysticSound(type) {

    try {

        if (!mysticAudioContext) {

            mysticAudioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

        }

        if (mysticAudioContext.state === "suspended") {
            await mysticAudioContext.resume();
        }

        const ctx = mysticAudioContext;
        const now = ctx.currentTime;

        // Opening and reversal have different sound directions.

        const frequencies = type === "awaken"
            ? [110, 164.81, 220, 329.63]
            : [329.63, 220, 164.81, 110];

        frequencies.forEach((frequency, index) => {

            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                frequency,
                now
            );

            oscillator.frequency.exponentialRampToValueAtTime(
                frequency * (type === "awaken" ? 1.5 : 0.65),
                now + 2
            );

            gain.gain.setValueAtTime(0.0001, now);

            gain.gain.exponentialRampToValueAtTime(
                0.045,
                now + 0.25 + index * 0.08
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + 2.8
            );

            oscillator.connect(gain);
            gain.connect(ctx.destination);

            oscillator.start(now);
            oscillator.stop(now + 3);

        });

    } catch (error) {

        console.warn("Mystic audio unavailable:", error);

    }

}


// ======================================
// GREEN FLASH EFFECT
// ======================================

const timeFlash = document.createElement("div");

timeFlash.id = "timeFlash";

document.body.appendChild(timeFlash);


function triggerGreenFlash() {

    timeFlash.classList.remove("active");

    // Restart the CSS animation.

    void timeFlash.offsetWidth;

    timeFlash.classList.add("active");

}


// ======================================
// TRANSITION HELPER
// ======================================

function wait(ms) {

    return new Promise(resolve => setTimeout(resolve, ms));

}


// ======================================
// GESTURE-ONLY EYE CONTROL
// ======================================

let isOpen = false;
let transitionRunning = false;


// ======================================
// CINEMATIC EYE TRANSITION
// ======================================

window.setEyeState = async function(state) {

    // Prevent duplicate transitions.

    if (isOpen === state || transitionRunning) return;

    transitionRunning = true;
    isOpen = state;

    // Play the appropriate sound.

    playMysticSound(state ? "awaken" : "reversal");

    try {

        // ==================================
        // OPEN THE EYE
        // ==================================

        if (state) {

            // 1. Open the Three.js Eye.

            if (typeof window.setEye3DOpen === "function") {
                window.setEye3DOpen(true);
            }

            if (eye) {
                eye.classList.add("open");
            }

            const artifact = document.querySelector(".artifact-section");

            if (artifact) {
                artifact.classList.add("awake");
            }

            if (statusText) {
                statusText.textContent = "THE TIME STONE IS AWAKENED";
            }

            if (instruction) {
                instruction.textContent =
                    "THE SECRETS OF TIME ARE NOW REVEALED";
            }

            // 2. Begin the emerald flash.

            document.body.classList.add("stone-awakening");

            triggerGreenFlash();

            try {

                if (music) {
                    await music.play();
                }

            } catch (error) {

                console.log("Background music playback was blocked.");

            }

            // 3. Let the flash fill the screen.

            await wait(1100);

            // 4. Transition into the Sanctum of Time.

            document.body.classList.remove("stone-awakening");

            document.body.classList.add("revelation-mode");

            if (dashboard) {
                dashboard.classList.add("visible");
            }

            if (timeModeButton) {
                timeModeButton.textContent =
                    "TIME REVERSAL — RETURN TO THE EYE";
            }

        }

        // ==================================
        // CLOSE THE EYE — TIME REVERSAL
        // ==================================

        else {

            // 1. Begin the emerald return flash.

            triggerGreenFlash();

            await wait(750);

            // 2. Hide the clock, date and quote.

            if (dashboard) {
                dashboard.classList.remove("visible");
            }

            document.body.classList.remove("revelation-mode");
            document.body.classList.remove("stone-awakening");
            document.body.classList.remove("time-reversal");

            // 3. Close the Three.js Eye.

            if (typeof window.setEye3DOpen === "function") {
                window.setEye3DOpen(false);
            }

            if (eye) {
                eye.classList.remove("open");
            }

            const artifact = document.querySelector(".artifact-section");

            if (artifact) {
                artifact.classList.remove("awake");
            }

            // 4. Restore the original ritual screen.

            if (statusText) {
                statusText.textContent = "THE ARTIFACT RESTS";
            }

            if (instruction) {
                instruction.textContent =
                    "PERFORM THE SACRED RITUAL";
            }

            if (timeModeButton) {
                timeModeButton.textContent = "TIME REVERSAL";
            }

            // 5. Stop the background soundtrack.

            if (music) {
                music.pause();
                music.currentTime = 0;
            }

        }

    } catch (error) {

        console.error("Eye transition error:", error);

    } finally {

        // Always release the transition lock.

        transitionRunning = false;

    }

};


// ======================================
// DAILY QUOTE BUTTON
// ======================================

if (newQuoteButton) {

    newQuoteButton.addEventListener("click", function() {

        if (!quoteText) return;

        quoteText.style.opacity = "0";

        setTimeout(() => {

            getDailyQuote();

            quoteText.style.opacity = "1";

        }, 200);

    });

}


// ======================================
// TIME REVERSAL BUTTON
// ======================================

if (timeModeButton) {

    timeModeButton.addEventListener("click", function() {

        if (isOpen && !transitionRunning) {

            window.setEyeState(false);

        }

    });

}


// ======================================
// MAGICAL PARTICLES
// ======================================

function createParticles() {

    if (!particlesContainer) return;

    particlesContainer.innerHTML = "";

    for (let i = 0; i < 45; i++) {

        const particle = document.createElement("div");

        particle.classList.add("particle");

        particle.style.left =
            Math.random() * 100 + "%";

        particle.style.animationDuration =
            (5 + Math.random() * 10) + "s";

        particle.style.animationDelay =
            Math.random() * 10 + "s";

        particle.style.opacity =
            Math.random() * 0.7;

        particlesContainer.appendChild(particle);

    }

}

createParticles();


// ======================================
// PHASE 10 — ENERGY PARTICLES
// ======================================

function createMysticParticles() {

    if (!energyParticles) return;

    energyParticles.innerHTML = "";

    for (let i = 0; i < 65; i++) {

        const particle = document.createElement("span");

        particle.className = "energy-particle";

        particle.style.left = Math.random() * 100 + "%";

        particle.style.top =
            (40 + Math.random() * 60) + "%";

        particle.style.animationDuration =
            (5 + Math.random() * 9) + "s";

        particle.style.animationDelay =
            (Math.random() * 8) + "s";

        particle.style.opacity =
            (0.2 + Math.random() * 0.8);

        energyParticles.appendChild(particle);

    }

}

createMysticParticles();


// ======================================
// INITIAL STATE
// ======================================

// The Eye always starts closed.

console.log("THE EYE OF AGAMOTTO — RITUAL MODE ACTIVE");
