// ═══════════════════════════════════════════════
// MODO DESAFIO — link 1:1 entre amigos
// Criar: qualquer palavra do dicionário (4–7 letras) vira um glifo
// codificado em base64 na URL (?challenge=...). Jogar: abre como um
// puzzle avulso, mesmo padrão do Modo Prática (não afeta stats/streak).
// ═══════════════════════════════════════════════

function encodeChallengeWord(word) {
  // btoa só aceita Latin1 — palavras PT-BR não têm acentos no dicionário
  // (ver dicionario.json), mas escapamos por segurança.
  return btoa(unescape(encodeURIComponent(word)));
}

function decodeChallengeWord(token) {
  try {
    return decodeURIComponent(escape(atob(token))).toUpperCase();
  } catch {
    return null;
  }
}

function buildChallengeLink(word) {
  const url = new URL(location.origin + location.pathname);
  url.searchParams.set("challenge", encodeChallengeWord(word));
  return url.toString();
}

// ── Modal de criação ──
function openChallengeModal() {
  const input = document.getElementById("challenge-word-input");
  const preview = document.getElementById("challenge-word-preview");
  const err = document.getElementById("challenge-word-err");
  const copyBtn = document.getElementById("challenge-copy-btn");
  if (input) input.value = "";
  if (preview) preview.innerHTML = "";
  if (err) err.textContent = "";
  if (copyBtn) {
    copyBtn.textContent = "Copiar Link do Desafio";
    copyBtn.disabled = true;
  }
  openM("challenge-modal");
  setTimeout(() => input && input.focus(), 50);
}

function renderChallengePreview(word) {
  const preview = document.getElementById("challenge-word-preview");
  if (!preview) return;
  preview.innerHTML = "";
  if (!word) return;
  const colors = {};
  word.split("").forEach((l, i) => {
    if (!colors[l]) colors[l] = GLYPH_COLORS[i % GLYPH_COLORS.length];
  });
  const stack = document.createElement("div");
  stack.className = "challenge-stack";
  word.split("").forEach((l) => {
    const svg = makeSVG(l, colors[l]);
    if (svg) {
      svg.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;";
      stack.appendChild(svg);
    }
  });
  preview.appendChild(stack);
}

function onChallengeWordInput() {
  const input = document.getElementById("challenge-word-input");
  const err = document.getElementById("challenge-word-err");
  const copyBtn = document.getElementById("challenge-copy-btn");
  if (!input) return;
  const word = input.value.toUpperCase().replace(/[^A-Z]/g, "");
  if (input.value !== word) input.value = word;

  if (!word) {
    renderChallengePreview(null);
    if (err) err.textContent = "";
    if (copyBtn) copyBtn.disabled = true;
    return;
  }
  if (word.length < 4 || word.length > 7) {
    renderChallengePreview(null);
    if (err) err.textContent = "A palavra precisa ter de 4 a 7 letras.";
    if (copyBtn) copyBtn.disabled = true;
    return;
  }
  if (!dicionarioValido(word)) {
    renderChallengePreview(null);
    if (err) err.textContent = `"${word}" não está no dicionário. Tente outra palavra.`;
    if (copyBtn) copyBtn.disabled = true;
    return;
  }
  if (err) err.textContent = "";
  if (copyBtn) copyBtn.disabled = false;
  renderChallengePreview(word);
}

async function copyChallengeLink() {
  const input = document.getElementById("challenge-word-input");
  const copyBtn = document.getElementById("challenge-copy-btn");
  if (!input || !input.value) return;
  const word = input.value.toUpperCase();
  if (!dicionarioValido(word)) return;

  const link = buildChallengeLink(word);
  try {
    await navigator.clipboard.writeText(link);
  } catch {
    // Fallback: seleciona o texto num input temporário
    const tmp = document.createElement("textarea");
    tmp.value = link;
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand("copy");
    } catch {}
    document.body.removeChild(tmp);
  }
  if (copyBtn) {
    copyBtn.textContent = "✓ Link copiado — envie para seu amigo!";
    setTimeout(() => {
      copyBtn.textContent = "Copiar Link do Desafio";
    }, 2500);
  }
  queueAch("called_out");
}

// ── Jogar um desafio recebido ──
function startChallengeMode(word) {
  // CURRENT_PUZZLE.word (não null) garante que dicionarioValido() aceite a
  // resposta certa mesmo se o link foi editado manualmente para uma palavra
  // fora do dicionário padrão (ver dicionarioValido em config.js).
  CURRENT_PUZZLE = { word, difficulty: null, difficultyLabel: "Desafio" };
  applyPuzzleWord(word);
  setPuzzleReady(true);

  CHALLENGE_MODO = true;
  CHALLENGE_WORD = word;
  PRATICA_MODO = false;
  ARQUIVO_MODO = false;

  _resetGState();
  G.cursor = nextCursor(0);

  const kd = document.getElementById("key-dot");
  if (kd) kd.classList.toggle("show", !G.keyUsed);

  _closeAllModals();

  buildAtts();
  buildBoxes();
  buildKB();
  renderDaily();
  renderYours();
  buildHeaderMeta();
  setFb("Um amigo te desafiou! Decodifique o glifo. 🎯", "");
}

async function exitChallengeMode() {
  let info;
  try {
    setPuzzleReady(false);
    setFb("Carregando puzzle atual...", "");
    const offset = window._dbgGetOffset ? window._dbgGetOffset() : 0;
    info = await fetchPuzzleByOffset(offset);
  } catch (e) {
    console.warn("[glif] exitChallengeMode erro:", e);
    setPuzzleReady(true);
    setFb("Não foi possível voltar ao puzzle atual.", "err");
    return;
  }

  CHALLENGE_MODO = false;
  CHALLENGE_WORD = null;
  applyPuzzleInfo(info);

  _resetGState();
  carregarEstado();
  G.cursor = nextCursor(0);

  const kd = document.getElementById("key-dot");
  if (kd) kd.classList.toggle("show", !G.keyUsed);

  _closeAllModals();

  buildAtts();
  buildBoxes();
  buildKB();
  renderDaily();
  renderYours();
  buildHeaderMeta(info.data);
  setFb("", "");

  if (G.done) {
    buildHistory();
    setTimeout(function () {
      if (G.won) winMod();
      else loseMod();
    }, 600);
  }
}

// Lê ?challenge= na carga da página. Retorna true se um desafio foi aberto
// (chamado a partir de bootstrapGame, antes de montar o puzzle do dia).
function tryStartChallengeFromUrl() {
  const token = new URLSearchParams(location.search).get("challenge");
  if (!token) return false;
  history.replaceState(null, "", location.pathname);

  const word = decodeChallengeWord(token);
  if (!word || word.length < 4 || word.length > 7 || !/^[A-Z]+$/.test(word)) {
    return false;
  }
  startChallengeMode(word);
  return true;
}
