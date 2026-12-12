const questions = [
  "I have felt hopeless and hollow.",
  "I have lost interest in things I enjoy.",
  "I felt worthless.",
  "Small things made me angry enough to want to lash out.",
  "I have had trouble sleeping because of racing thoughts.",
  "I just wanted to give up on life.",
  "I found everyone annoying.",
  "I wished I had never been born.",
  "I have felt irritated or avoided people.",
  "I have had thoughts of hurting myself or wanting to escape reality."
];
let current = 0;
let answers = [];
const $ = id => document.getElementById(id);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

function startQuiz() {
  $("start").hidden = $("history").hidden = true;
  $("quiz").hidden = false;
  showQuestion();
}
function showQuestion() {
  $("question").textContent = questions[current];
  $("count").textContent = "Question " + (current + 1) + " of " + questions.length;
  $("progress").style.width = (current / questions.length) * 100 + "%";
  $("runner").style.left = (current / questions.length) * 100 + "%";
  $("back").hidden = current === 0;
}
function answer(points) {
  answers[current] = points;
  current++;
  if (current < questions.length) showQuestion();
  else showResult();
}
function goBack() {
  current--;
  showQuestion();
}
function showResult() {
  const total = answers.reduce((a, b) => a + b, 0);
  $("quiz").hidden = true;
  $("result").hidden = false;
  $("score").textContent = "Your score: " + total + " out of 30";
  $("meter").style.width = (total / 30) * 100 + "%";
  let message;
  if (total <= 7) message = "Minimal distress. Well done, keep looking after yourself.";
  else if (total <= 14) message = "Mild distress. Rest, journal and talk to someone you trust.";
  else if (total <= 21) message = "Moderate distress. Please consider talking to a counsellor or therapist.";
  else message = "High distress. You don't have to carry this alone. Please reach out to a mental health professional soon.";
  $("message").textContent = message;
  // Questions 6, 8 and 10 are safety questions
  $("urgent").hidden = ![5, 7, 9].some(i => answers[i] > 0);
  const history = load("history", []);
  history.unshift({ date: new Date().toLocaleDateString(), total });
  save("history", history.slice(0, 5));
}
function showHistory() {
  const history = load("history", []);
  $("history").hidden = !history.length;
  $("list").innerHTML = history.map(h => "<li>" + h.date + ": <b>" + Number(h.total) + "/30</b></li>").join("");
}
function clearHistory() {
  save("history", []);
  showHistory();
}

if ($("history")) {
  showHistory();
  document.querySelectorAll("[data-mood]").forEach(btn => btn.onclick = () => {
    const mood = btn.dataset.mood;
    $("moodNote").textContent = mood === "Happy" || mood === "Okay"
      ? "Glad you checked in."
      : "Thank you for being honest. Be gentle with yourself today.";
  });
}

let timer;
function breathe() {
  const circle = $("circle"), button = $("breathe");
  if (timer) {
    clearTimeout(timer);
    timer = null;
    circle.className = "circle";
    circle.textContent = "Ready?";
    button.textContent = "Start breathing";
    return;
  }
  button.textContent = "Stop";
  (function step(inhale) {
    circle.className = "circle" + (inhale ? " big" : "");
    circle.textContent = inhale ? "Breathe in" : "Breathe out";
    timer = setTimeout(() => step(!inhale), 4000);
  })(true);
}

if ($("journal")) $("journal").value = load("journal", "");
function saveJournal() {
  $("saved").textContent = save("journal", $("journal").value) ? "Entry saved." : "Could not save in this browser.";
}

// Tap a picture patch to make it jump
document.querySelectorAll(".patch, .heart, .bear").forEach(img => img.onclick = () =>
  img.animate([{ scale: 1 }, { scale: 1.2, rotate: "8deg" }, { scale: 1 }], 450));
