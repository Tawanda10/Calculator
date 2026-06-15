// Calculator — immediate-execution logic (no eval, fully keyboard-friendly).
// State is kept in a small object so the logic is easy to follow and test.

const state = {
  current: "0",      // what the user is currently typing
  previous: null,    // the stored operand (a number) waiting for an operation
  operator: null,    // the pending operator: + - * /
  overwrite: true,   // should the next digit replace the display?
};

const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");
const keys = document.querySelector(".keys");

const OP_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// Format numbers with thousands separators while keeping decimals usable.
function format(value) {
  if (value === "Error") return value;
  const [intPart, decPart] = String(value).split(".");
  const withCommas = Number(intPart).toLocaleString("en-US");
  return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
}

function render() {
  currentEl.textContent = format(state.current);
  if (state.operator && state.previous !== null) {
    historyEl.textContent = `${format(state.previous)} ${OP_SYMBOLS[state.operator]}`;
  } else {
    historyEl.textContent = "";
  }
  // Highlight the active operator key.
  document.querySelectorAll(".key--op").forEach((k) => {
    k.classList.toggle("is-active", k.dataset.op === state.operator && state.overwrite);
  });
}

function inputDigit(digit) {
  if (digit === "." && state.current.includes(".")) return;
  if (state.overwrite) {
    state.current = digit === "." ? "0." : digit;
    state.overwrite = false;
  } else {
    state.current = state.current === "0" && digit !== "." ? digit : state.current + digit;
  }
  render();
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Error" : a / b;
    default: return b;
  }
}

function chooseOperator(nextOp) {
  const inputValue = parseFloat(state.current);
  if (state.previous !== null && state.operator && !state.overwrite) {
    const result = compute(state.previous, inputValue, state.operator);
    if (result === "Error") return showError();
    state.previous = roundResult(result);
    state.current = String(state.previous);
  } else {
    state.previous = inputValue;
  }
  state.operator = nextOp;
  state.overwrite = true;
  render();
}

function equals() {
  if (state.operator === null || state.previous === null) return;
  const result = compute(state.previous, parseFloat(state.current), state.operator);
  if (result === "Error") return showError();
  state.current = String(roundResult(result));
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

// Avoid long floating-point tails like 0.1 + 0.2 = 0.30000000000000004
function roundResult(n) {
  return Math.round((n + Number.EPSILON) * 1e10) / 1e10;
}

function showError() {
  state.current = "Error";
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

function clearAll() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

function deleteLast() {
  if (state.overwrite || state.current === "Error") return;
  state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
  if (state.current === "0") state.overwrite = true;
  render();
}

function percent() {
  state.current = String(roundResult(parseFloat(state.current) / 100));
  render();
}

// Click handling via event delegation — one listener for every button.
keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.num !== undefined) inputDigit(btn.dataset.num);
  else if (btn.dataset.op) chooseOperator(btn.dataset.op);
  else if (btn.dataset.action === "equals") equals();
  else if (btn.dataset.action === "clear") clearAll();
  else if (btn.dataset.action === "delete") deleteLast();
  else if (btn.dataset.action === "percent") percent();
});

// Keyboard support so it feels like a real calculator.
window.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") inputDigit(e.key);
  else if (e.key === ".") inputDigit(".");
  else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") deleteLast();
  else if (e.key === "Escape") clearAll();
  else if (e.key === "%") percent();
});

render();
