// Symbols used on cards (8 pairs = 16 cards)
const symbols = ["!", "@", "#", "$", "^", "*"];

const gameBoard = document.getElementById("gameBoard");
const restartBtn = document.getElementById("restartBtn");
const moveCountEl = document.getElementById("moveCount");
const matchCountEl = document.getElementById("matchCount");

// Game state
let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;

/**
 * Initialize / restart game:
 *  - build deck (duplicate + shuffle symbols)
 *  - render cards in DOM
 *  - reset counters and state
 */
function initGame() {
  // Reset state
  cards = [];
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matches = 0;
  moveCountEl.textContent = moves;
  matchCountEl.textContent = matches;

  // Clear old DOM
  gameBoard.innerHTML = "";

  // Create deck: duplicate symbols (pairs) and shuffle
  const deck = shuffle([...symbols, ...symbols]);

  // Render cards
  deck.forEach((symbol, index) => {
    const cardEl = createCardElement(symbol, index);
    gameBoard.appendChild(cardEl);
    cards.push(cardEl);
  });
}

/**
 * Fisher–Yates shuffle to randomize an array in-place.
 */
function shuffle(array) {
  let currentIndex = array.length;
  while (currentIndex !== 0) {
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // Swap
    const temp = array[currentIndex];
    array[currentIndex] = array[randomIndex];
    array[randomIndex] = temp;
  }
  return array;
}

/**
 * Create a single card DOM element.
 * Uses data-symbol to store matching value.
 */
function createCardElement(symbol, id) {
  const card = document.createElement("div");
  card.classList.add("card");
  card.dataset.symbol = symbol;
  card.dataset.id = id;

  const inner = document.createElement("div");
  inner.classList.add("card-inner");

  const front = document.createElement("div");
  front.classList.add("card-face", "card-front");
  front.textContent = symbol;

  const back = document.createElement("div");
  back.classList.add("card-face", "card-back");
  back.textContent = "❓";

  inner.appendChild(front);
  inner.appendChild(back);
  card.appendChild(inner);

  card.addEventListener("click", handleCardClick);

  return card;
}

/**
 * Handle click on a card:
 *  - ignore if board locked or card already flipped/matched
 *  - flip up to two cards and then check match
 */
function handleCardClick(e) {
  const card = e.currentTarget;

  if (lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;
  moveCountEl.textContent = moves;

  checkForMatch();
}

/**
 * Compare two open cards.
 */
function checkForMatch() {
  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    disableMatchedCards();
  } else {
    unflipCards();
  }
}

/**
 * Keep matched cards face-up and disable click.
 */
function disableMatchedCards() {
  firstCard.classList.add("matched");
  secondCard.classList.add("matched");

  firstCard.removeEventListener("click", handleCardClick);
  secondCard.removeEventListener("click", handleCardClick);

  matches++;
  matchCountEl.textContent = matches;

  resetTurn();

  // Optional: basic win message
  if (matches === symbols.length) {
    setTimeout(() => {
      alert(`You win! Total moves: ${moves}`);
    }, 300);
  }
}

/**
 * Flip both cards back after a short delay.
 */
function unflipCards() {
  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    resetTurn();
  }, 800);
}

/**
 * Reset selection for next turn.
 */
function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

// Restart button
restartBtn.addEventListener("click", initGame);

// Start first game
initGame();
