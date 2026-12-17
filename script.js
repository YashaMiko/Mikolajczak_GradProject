document.addEventListener("DOMContentLoaded", () => {
    const music = document.getElementById("bgm");
    const toggle = document.getElementById("music-toggle");
    const startBtn = document.getElementById("start-btn");
    const tavern = document.querySelector(".Tavern");

    const TARGET_VOLUME = 0.4;
    const FADE_MS = 2000;

    let fadeTimer = null;
    let started = false;

    function fadeTo(target, duration, onDone) {
        if (!music) return;
        clearInterval(fadeTimer);
        const steps = 40;
        const stepTime = duration / steps;
        const delta = (target - music.volume) / steps;

        if (delta === 0) {
            if (onDone) onDone();
            return;
        }

        fadeTimer = setInterval(() => {
            music.volume = Math.min(1, Math.max(0, music.volume + delta));
            if ((delta > 0 && music.volume >= target) ||
                (delta < 0 && music.volume <= target)) {
                music.volume = target;
                clearInterval(fadeTimer);
                if (onDone) onDone();
            }
        }, stepTime);
    }

    function fadeIn() {
        if (!music) return;
        music.volume = 0;
        music.play().then(() => {
            if (toggle) toggle.textContent = "🔊";
            fadeTo(TARGET_VOLUME, FADE_MS);
        }).catch(() => {
            if (toggle) toggle.textContent = "🔇";
        });
    }

    function fadeOut() {
        fadeTo(0, FADE_MS, () => {
            music.pause();
            if (toggle) toggle.textContent = "🔇";
        });
    }

    startBtn.addEventListener("click", () => {
        if (started) return;
        started = true;

        // Show the tavern first, then fade it in
        tavern.classList.add("active");
        requestAnimationFrame(() => {
            requestAnimationFrame(() => tavern.classList.add("visible"));
        });

        document.body.classList.add("adventure-started");
        tavern.scrollIntoView({ behavior: "smooth", block: "start" });
        startBtn.style.visibility = "hidden";

        fadeIn();
    });

    if (toggle) {
        toggle.addEventListener("click", () => {
            if (!started || !music) return;
            if (music.paused) {
                fadeIn();
            } else {
                fadeOut();
            }
        });
    }

    // ---------- Click-to-flip character cards ----------
    const characters = document.querySelector(".characters");

    if (characters) {
        characters.addEventListener("click", (e) => {
            const card = e.target.closest(".card");
            if (card) card.classList.toggle("flipped");
        });

        // Keyboard support: Enter or Space flips the focused card
        characters.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            const card = e.target.closest(".card");
            if (card) {
                e.preventDefault();
                card.classList.toggle("flipped");
            }
        });
    }
});


(function () {
var OUTCOMES = [
    { max: 1,  title: "Critical failure", text: "Wow... that really is a cave... I wonder if those mushrooms are edible" },
    { max: 10,  title: "Failure",          text: "You know that this cave goes deep, there could be something dangerous lurking inside it." },
    { max: 19,  title: "Pass",          text: "All around the continent, caves like this lead to a new region that isn't quite like the world above..." },
    { max: 20, title: "Critical success", text: "This is one of the few entrances to the Underdark, a massive, sunless network of caves, caverns, and tunnels stretching beneath entire continents." }
  ];

  // 2. Number of sides
  var SIDES = 20;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var randomRoll = function () { return Math.floor(Math.random() * SIDES) + 1; };

  // Works for any number of .story-dice blocks on the page
  document.querySelectorAll(".story-dice").forEach(function (root) {
    var btn    = root.querySelector(".sd-btn");
    var num    = root.querySelector(".sd-num");
    var result = root.querySelector(".sd-result");

    function showOutcome(roll) {
      var outcome = OUTCOMES.find(function (o) { return roll <= o.max; });
      result.innerHTML = "<strong>" + roll + ": " + outcome.title + "</strong>" + outcome.text;
      result.classList.remove("sd-show");
      void result.offsetWidth;            // restart the fade-in
      result.classList.add("sd-show");
    }

    btn.addEventListener("click", function () {
      var final = randomRoll();
      result.textContent = "";
      result.classList.remove("sd-show");

      if (reduce) {                       // no animation for motion-sensitive visitors
        num.textContent = final;
        showOutcome(final);
        return;
      }

      btn.disabled = true;
      root.classList.add("sd-rolling");
      var flicker = setInterval(function () { num.textContent = randomRoll(); }, 70);

      setTimeout(function () {
        clearInterval(flicker);
        num.textContent = final;
        root.classList.remove("sd-rolling");
        btn.disabled = false;
        showOutcome(final);
      }, 1300);
    });
  });
})();