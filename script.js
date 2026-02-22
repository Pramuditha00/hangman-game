// MATRIX BACKGROUND EFFECT

const canvas = document.getElementById("matrix-bg");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const fontSize = 16;
const columns = canvas.width / fontSize;

const drops = [];
for (let x = 0; x < columns; x++) {
    drops[x] = 1;
}

function drawMatrix() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    //ctx.fillStyle = "rgba(0, 255, 0, 0.3)";  // 30% opacity green
    ctx.fillStyle = "rgba(120, 180, 255, 0.3)";  // soft blue
    ctx.font = fontSize + "px monospace";

    for (let i = 0; i < drops.length; i++) {
        const text = letters.charAt(Math.floor(Math.random() * letters.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }

        drops[i]++;
    }
}

setInterval(drawMatrix, 50);

// resize fix
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const WORDS = {
      tech: [
        { w: "python", h: "A popular programming language." },
        { w: "linux", h: "An open-source operating system." },
        { w: "docker", h: "Containers platform." },
        { w: "server", h: "Provides services over a network." },
        { w: "network", h: "Connected computers and devices." },
        { w: "database", h: "Stores data in structured form." }
      ],
      animals: [
        { w: "elephant", h: "The largest land animal." },
        { w: "giraffe", h: "Has a very long neck." },
        { w: "kangaroo", h: "Famous for hopping." },
        { w: "penguin", h: "A bird that cannot fly." },
        { w: "dolphin", h: "A smart sea mammal." }
      ],
      food: [
        { w: "pizza", h: "Cheesy and round." },
        { w: "banana", h: "Yellow fruit." },
        { w: "sandwich", h: "Two breads with filling." },
        { w: "noodles", h: "Long and slurpy." },
        { w: "chocolate", h: "Sweet treat from cocoa." }
      ]
    };

    const PICS = [
` +---+
 |   |
     |
     |
     |
     |
=======`,
` +---+
 |   |
 O   |
     |
     |
     |
=======`,
` +---+
 |   |
 O   |
 |   |
     |
     |
=======`,
` +---+
 |   |
 O   |
/|   |
     |
     |
=======`,
` +---+
 |   |
 O   |
/|\\  |
     |
     |
=======`,
` +---+
 |   |
 O   |
/|\\  |
/    |
     |
=======`,
` +---+
 |   |
 O   |
/|\\  |
/ \\  |
     |
=======`
    ];

    const els = {
      word: document.getElementById("word"),
      keyboard: document.getElementById("keyboard"),
      board: document.getElementById("board"),
      status: document.getElementById("status"),
      final: document.getElementById("final"),
      wrongCount: document.getElementById("wrongCount"),
      maxWrong: document.getElementById("maxWrong"),
      usedCount: document.getElementById("usedCount"),
      newGame: document.getElementById("newGame"),
      category: document.getElementById("category"),
      catLabel: document.getElementById("catLabel"),
    };

    let secret = "";
    let hint = "";
    let guessed = new Set();
    let used = new Set();
    let wrong = 0;
    let gameOver = false;

    function pickWord() {
      const cat = els.category.value;
      const list = WORDS[cat];
      const item = list[Math.floor(Math.random() * list.length)];
      secret = item.w.toLowerCase();
      hint = item.h;
      els.catLabel.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    }

    function renderWord() {
      els.word.innerHTML = "";
      for (const ch of secret) {
        const slot = document.createElement("div");
        slot.className = "slot";
        if (guessed.has(ch)) {
          slot.textContent = ch.toUpperCase();
        } else {
          slot.textContent = "_";
          slot.classList.add("blank");
        }
        els.word.appendChild(slot);
      }
    }

    function renderKeyboard() {
      els.keyboard.innerHTML = "";
      const letters = "abcdefghijklmnopqrstuvwxyz".split("");
      letters.forEach(letter => {
        const btn = document.createElement("button");
        btn.className = "key";
        btn.textContent = letter.toUpperCase();
        btn.disabled = used.has(letter) || gameOver;

        if (used.has(letter)) {
          btn.classList.add(secret.includes(letter) ? "good" : "bad");
        }

        btn.addEventListener("click", () => guess(letter));
        els.keyboard.appendChild(btn);
      });
    }

    function renderBoard() {
      els.board.textContent = PICS[wrong];
      els.wrongCount.textContent = String(wrong);
      els.maxWrong.textContent = String(PICS.length - 1);
      els.usedCount.textContent = String(used.size);
    }

    function setStatus(msg, type="") {
      els.status.textContent = msg;
      els.status.className = "status " + type;
    }

    function setFinal(msg, type="") {
      els.final.textContent = msg;
      els.final.className = "status " + type;
    }

    function checkWinLose() {
      const won = [...secret].every(ch => guessed.has(ch));
      const lost = wrong >= PICS.length - 1;

      if (won) {
        gameOver = true;
        setStatus("✅ You won!", "good");
        setFinal(`Word: ${secret.toUpperCase()} — Hint: ${hint}`, "good");
      } else if (lost) {
        gameOver = true;
        setStatus("❌ You lost!", "bad");
        setFinal(`Word was: ${secret.toUpperCase()} — Hint: ${hint}`, "bad");
        // reveal word
        for (const ch of secret) guessed.add(ch);
      } else {
        setFinal(`Hint: ${hint}`, "");
      }
    }

    function guess(letter) {
      if (gameOver) return;
      letter = letter.toLowerCase();
      if (!/^[a-z]$/.test(letter)) return;
      if (used.has(letter)) return;

      used.add(letter);

      if (secret.includes(letter)) {
        guessed.add(letter);
        setStatus("Nice! ✅", "good");
      } else {
        wrong += 1;
        setStatus("Oops! ❌", "bad");
      }

      renderWord();
      renderKeyboard();
      renderBoard();
      checkWinLose();
    }

    function newGame() {
      guessed = new Set();
      used = new Set();
      wrong = 0;
      gameOver = false;
      pickWord();
      setStatus("Start guessing letters!", "");
      setFinal("", "");
      renderWord();
      renderKeyboard();
      renderBoard();
      checkWinLose();
    }

    // Keyboard typing support
    window.addEventListener("keydown", (e) => {
      if (e.key && e.key.length === 1) guess(e.key);
    });

    els.newGame.addEventListener("click", newGame);
    els.category.addEventListener("change", newGame);

    // Start
    newGame();