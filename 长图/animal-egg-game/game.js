const animals = [
  ["chicken", "鸡", "Chicken", "🐔", "farm"],
  ["rooster", "公鸡", "Rooster", "🐓", "farm"],
  ["duck", "鸭", "Duck", "🦆", "farm"],
  ["goose", "鹅", "Goose", "🪿", "farm"],
  ["turkey", "火鸡", "Turkey", "🦃", "farm"],
  ["quail", "鹌鹑", "Quail", "🐦", "farm"],
  ["pigeon", "鸽子", "Pigeon", "🕊️", "bird"],
  ["dove", "白鸽", "Dove", "🕊️", "bird"],
  ["swan", "天鹅", "Swan", "🦢", "bird"],
  ["peacock", "孔雀", "Peacock", "🦚", "bird"],
  ["cat", "猫", "Cat", "🐱", "pet"],
  ["dog", "狗", "Dog", "🐶", "pet"],
  ["rabbit", "兔子", "Rabbit", "🐰", "pet"],
  ["mouse", "老鼠", "Mouse", "🐭", "pet"],
  ["horse", "马", "Horse", "🐴", "farm"],
  ["cow", "牛", "Cow", "🐮", "farm"],
  ["sheep", "羊", "Sheep", "🐑", "farm"],
  ["goat", "山羊", "Goat", "🐐", "farm"],
  ["pig", "猪", "Pig", "🐷", "farm"],
  ["donkey", "驴", "Donkey", "🫏", "farm"],
  ["monkey", "猴子", "Monkey", "🐵", "wild"],
  ["elephant", "大象", "Elephant", "🐘", "wild"],
  ["panda", "熊猫", "Panda", "🐼", "wild"],
  ["fox", "狐狸", "Fox", "🦊", "wild"],
  ["bear", "熊", "Bear", "🐻", "wild"],
  ["deer", "鹿", "Deer", "🦌", "wild"],
  ["wolf", "狼", "Wolf", "🐺", "wild"],
  ["lion", "狮子", "Lion", "🦁", "wild"],
  ["tiger", "老虎", "Tiger", "🐯", "wild"],
  ["leopard", "豹子", "Leopard", "🐆", "wild"],
  ["zebra", "斑马", "Zebra", "🦓", "wild"],
  ["giraffe", "长颈鹿", "Giraffe", "🦒", "wild"],
  ["eagle", "鹰", "Eagle", "🦅", "bird"],
  ["owl", "猫头鹰", "Owl", "🦉", "bird"],
  ["parrot", "鹦鹉", "Parrot", "🦜", "bird"],
  ["crow", "乌鸦", "Crow", "🐦‍⬛", "bird"],
  ["sparrow", "麻雀", "Sparrow", "🐦", "bird"],
  ["flamingo", "火烈鸟", "Flamingo", "🦩", "bird"],
  ["penguin", "企鹅", "Penguin", "🐧", "bird"],
  ["seagull", "海鸥", "Seagull", "🐦", "bird"],
  ["fish", "鱼", "Fish", "🐟", "sea"],
  ["shark", "鲨鱼", "Shark", "🦈", "sea"],
  ["dolphin", "海豚", "Dolphin", "🐬", "sea"],
  ["whale", "鲸鱼", "Whale", "🐳", "sea"],
  ["octopus", "章鱼", "Octopus", "🐙", "sea"],
  ["crab", "螃蟹", "Crab", "🦀", "sea"],
  ["turtle", "海龟", "Turtle", "🐢", "sea"],
  ["jellyfish", "水母", "Jellyfish", "🪼", "sea"],
  ["seahorse", "海马", "Seahorse", "🪸", "sea"],
  ["starfish", "海星", "Starfish", "⭐", "sea"]
].map(([id, nameCN, nameEN, emoji, category]) => ({ id, nameCN, nameEN, emoji, category }));

const animalButton = document.querySelector("#animalButton");
const animalEmoji = document.querySelector("#animalEmoji");
const animalEn = document.querySelector("#animalEn");
const animalCn = document.querySelector("#animalCn");
const eggButton = document.querySelector("#eggButton");
const message = document.querySelector("#message");
const scoreEl = document.querySelector("#score");
const miniList = document.querySelector("#miniList");
const prevAnimal = document.querySelector("#prevAnimal");
const nextAnimal = document.querySelector("#nextAnimal");

let index = 0;
let score = 0;
let busy = false;
let audioContext;

function renderAnimal() {
  const animal = animals[index];
  animalEmoji.textContent = animal.emoji;
  animalEn.textContent = animal.nameEN;
  animalCn.textContent = animal.nameCN;
  renderMiniList();
}

function renderMiniList() {
  miniList.innerHTML = "";
  for (let offset = -3; offset <= 3; offset += 1) {
    const itemIndex = (index + offset + animals.length) % animals.length;
    const button = document.createElement("button");
    button.className = `mini${offset === 0 ? " active" : ""}`;
    button.type = "button";
    button.textContent = animals[itemIndex].emoji;
    button.setAttribute("aria-label", animals[itemIndex].nameEN);
    button.addEventListener("click", () => {
      index = itemIndex;
      renderAnimal();
      sayAnimal();
    });
    miniList.appendChild(button);
  }
}

function ensureAudio() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioContext) audioContext = new AudioCtor();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function chirp(category) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const base = {
    farm: 360,
    pet: 520,
    wild: 170,
    bird: 740,
    sea: 260
  }[category] || 420;

  osc.type = category === "sea" ? "sine" : "triangle";
  filter.type = "lowpass";
  filter.frequency.value = category === "bird" ? 2200 : 1200;
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.exponentialRampToValueAtTime(base * 1.8, now + .12);
  osc.frequency.exponentialRampToValueAtTime(Math.max(80, base * .72), now + .28);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(.22, now + .03);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .36);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + .38);
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = .82;
  utterance.pitch = 1.12;
  window.speechSynthesis.speak(utterance);
}

function sayAnimal() {
  const animal = animals[index];
  chirp(animal.category);
  speak(animal.nameEN);
}

function layEgg() {
  eggButton.classList.remove("hidden", "drop", "cracking");
  void eggButton.offsetWidth;
  eggButton.classList.add("drop");
  message.textContent = "蛋来了，点一下孵化";
}

function randomNextAnimal() {
  let next = Math.floor(Math.random() * animals.length);
  if (next === index) next = (next + 1) % animals.length;
  return next;
}

animalButton.addEventListener("click", () => {
  if (busy) return;
  busy = true;
  animalButton.classList.remove("bounce");
  void animalButton.offsetWidth;
  animalButton.classList.add("bounce");
  message.textContent = `${animals[index].nameEN}!`;
  sayAnimal();
  window.setTimeout(() => {
    layEgg();
    busy = false;
  }, 720);
});

eggButton.addEventListener("click", () => {
  if (busy || eggButton.classList.contains("hidden")) return;
  busy = true;
  eggButton.classList.add("cracking");
  chirp("bird");
  window.setTimeout(() => {
    eggButton.classList.add("hidden");
    index = randomNextAnimal();
    score += 1;
    scoreEl.textContent = score;
    renderAnimal();
    message.textContent = `孵化成功：${animals[index].nameEN}`;
    animalButton.classList.remove("bounce");
    void animalButton.offsetWidth;
    animalButton.classList.add("bounce");
    speak(animals[index].nameEN);
    busy = false;
  }, 820);
});

prevAnimal.addEventListener("click", () => {
  index = (index - 1 + animals.length) % animals.length;
  renderAnimal();
});

nextAnimal.addEventListener("click", () => {
  index = (index + 1) % animals.length;
  renderAnimal();
});

renderAnimal();
