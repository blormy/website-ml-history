'use strict';

function initLevel1Round(ctx) {
  var stageEl = ctx.stageEl;
  var cfg = ctx.cfg;
  var state = ctx.state;

  ctx.cleanupLevel();
  state.active = true;
  ctx.startTimer();
  stageEl.innerHTML = '';

  var phraseIdx = ctx.pickUniqueIndex(LEVEL1_PHRASES.length, state.usedLevel1Idx);
  var phraseObj = LEVEL1_PHRASES[phraseIdx];
  var targetWords = (cfg.lvl1Length === 6 ? phraseObj.words6 : phraseObj.words5).slice();

  var distractors = shuffleArray(LEVEL1_DISTRACTORS).slice(0, cfg.distractors);
  var poolItems = shuffleArray(targetWords.concat(distractors));

  var INIT_WIDTHS = [102, 108, 114, 120];
  var MAX_RING_WIDTH = 320;
  var GROW_SPEED = 85;

  var nextExpectedIndex = 0;
  var lastPlacedWidth = null;
  var selectedRingEl = null;
  var draggedRingEl = null;
  var isGrowing = false;
  var growWidthFloat = 0;
  var lastFrame = 0;

  var header = document.createElement('div');
  header.className = 'stage-header';
  header.innerHTML =
    '<div class="stage-header__task">Соберите фразу на стержне (' + targetWords.length + ' колец) — тема: «' + phraseObj.hint + '»</div>' +
    '<div class="stage-header__hint">Клик — выбрать кольцо &bull; Зажмите D / &rarr; / кнопку слева для роста &bull; Перенос на башню — поставить</div>';
  stageEl.appendChild(header);

  var grid = document.createElement('div');
  grid.className = 'lvl1-grid';

  var leftCol = document.createElement('div');
  leftCol.className = 'lvl1-left';

  var pool = document.createElement('div');
  pool.className = 'lvl1-pool';

  var sizeBar = document.createElement('div');
  sizeBar.className = 'lvl1-size-bar';
  sizeBar.innerHTML =
    '<div class="lvl1-size-bar__info" id="lvl1SizeText">Выберите кольцо слева</div>' +
    '<button type="button" class="btn btn--primary btn--sm lvl1-hold-btn" id="lvl1GrowBtn" disabled>Удерживать для роста (D)</button>';

  leftCol.appendChild(pool);
  leftCol.appendChild(sizeBar);

  var towerWrap = document.createElement('div');
  towerWrap.className = 'tower-wrap';
  towerWrap.innerHTML =
    '<div class="tower-rod"></div>' +
    '<div class="tower-rings" id="lvl1TowerRings"></div>' +
    '<div class="tower-base"></div>';

  grid.appendChild(leftCol);
  grid.appendChild(towerWrap);
  stageEl.appendChild(grid);

  var phraseOut = document.createElement('div');
  phraseOut.className = 'phrase-output';
  phraseOut.innerHTML = '<span style="color: var(--color-text-muted); font-weight: 500;">Собранная фраза появится здесь...</span>';
  stageEl.appendChild(phraseOut);

  var feedback = document.createElement('div');
  feedback.className = 'stage-feedback';
  stageEl.appendChild(feedback);

  var sizeTextEl = document.getElementById('lvl1SizeText');
  var growBtn = document.getElementById('lvl1GrowBtn');
  var towerRings = document.getElementById('lvl1TowerRings');
  var towerBaseEl = towerWrap.querySelector('.tower-base');

  function setFeedback(text, isOk) {
    feedback.textContent = text;
    feedback.className = 'stage-feedback';
    void feedback.offsetWidth;
    feedback.className = 'stage-feedback ' + (isOk ? 'stage-feedback--ok' : 'stage-feedback--err');
  }

  function updateSizeBar() {
    if (!selectedRingEl || selectedRingEl.getAttribute('data-placed') === '1') {
      sizeTextEl.textContent = 'Выберите кольцо слева';
      growBtn.disabled = true;
      return;
    }
    var word = selectedRingEl.getAttribute('data-word');
    var widthPx = parseInt(selectedRingEl.getAttribute('data-width'), 10);
    if (widthPx >= MAX_RING_WIDTH) {
      sizeTextEl.innerHTML = 'Выбрано кольцо «<strong>' + word + '</strong>» (максимальный размер)';
      growBtn.disabled = true;
    } else {
      sizeTextEl.innerHTML = 'Выбрано кольцо «<strong>' + word + '</strong>»';
      growBtn.disabled = !state.active;
    }
  }

  function stopGrowing() {
    if (!isGrowing) {
      return;
    }
    isGrowing = false;
    growBtn.classList.remove('is-holding');
    if (state.animFrameId) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
  }

  function clampRingLeft(ringEl, widthPx) {
    var poolW = pool.clientWidth || 420;
    var curLeft = parseInt(ringEl.style.left, 10) || 0;
    var maxLeft = Math.max(8, poolW - widthPx - 10);
    if (curLeft > maxLeft) {
      ringEl.style.left = maxLeft + 'px';
    }
  }

  function growStep(now) {
    if (!isGrowing || !state.active || !selectedRingEl || selectedRingEl.getAttribute('data-placed') === '1') {
      stopGrowing();
      return;
    }
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    growWidthFloat = Math.min(MAX_RING_WIDTH, growWidthFloat + GROW_SPEED * cfg.speedMult * dt);

    var roundedWidth = Math.round(growWidthFloat);
    selectedRingEl.setAttribute('data-width', String(roundedWidth));
    selectedRingEl.style.width = roundedWidth + 'px';
    clampRingLeft(selectedRingEl, roundedWidth);
    updateSizeBar();

    if (growWidthFloat >= MAX_RING_WIDTH) {
      stopGrowing();
      return;
    }
    state.animFrameId = requestAnimationFrame(growStep);
  }

  function startGrowing() {
    if (!state.active || isGrowing || !selectedRingEl || selectedRingEl.getAttribute('data-placed') === '1') {
      return;
    }
    var curWidth = parseInt(selectedRingEl.getAttribute('data-width'), 10);
    if (curWidth >= MAX_RING_WIDTH) {
      return;
    }
    isGrowing = true;
    growWidthFloat = curWidth;
    growBtn.classList.add('is-holding');
    lastFrame = performance.now();
    state.animFrameId = requestAnimationFrame(growStep);
  }

  function selectRing(ringEl) {
    if (!state.active || !ringEl || ringEl.getAttribute('data-placed') === '1') {
      return;
    }
    stopGrowing();
    if (selectedRingEl && selectedRingEl !== ringEl) {
      selectedRingEl.classList.remove('is-selected');
    }
    selectedRingEl = ringEl;
    selectedRingEl.classList.add('is-selected');
    updateSizeBar();
  }

  function updatePhraseOutput(completed) {
    if (completed) {
      phraseOut.textContent = targetWords.join(' ');
      return;
    }
    phraseOut.innerHTML = '';
    for (var k = 0; k < nextExpectedIndex; k++) {
      var chip = document.createElement('span');
      chip.className = 'phrase-word-chip';
      chip.textContent = targetWords[k];
      phraseOut.appendChild(chip);
    }
  }

  function tryPlaceRing(ringEl) {
    if (!state.active || !ringEl || ringEl.getAttribute('data-placed') === '1') {
      return;
    }
    stopGrowing();
    var word = ringEl.getAttribute('data-word');
    var ringWidth = parseInt(ringEl.getAttribute('data-width'), 10);

    if (word !== targetWords[nextExpectedIndex]) {
      ringEl.classList.remove('anim-ring-shake');
      void ringEl.offsetWidth;
      ringEl.classList.add('anim-ring-shake');
      setFeedback('Не то слово! Следующим должно быть слово №' + (nextExpectedIndex + 1) + ' (−' + cfg.pointsPenalty + ' б.)', false);
      ctx.applyPenalty(cfg.pointsPenalty, true);
      return;
    }

    var maxBaseWidth = (towerBaseEl && towerBaseEl.offsetWidth) ? towerBaseEl.offsetWidth : 260;
    if (ringWidth > maxBaseWidth) {
      ringEl.classList.remove('anim-ring-shake');
      void ringEl.offsetWidth;
      ringEl.classList.add('anim-ring-shake');
      state.active = false;
      growBtn.disabled = true;
      setFeedback('Проигрыш! Кольцо «' + word + '» шире основания башни.', false);
      state.roundTimeoutId = setTimeout(function () {
        ctx.endLevel(false, 'Кольцо «' + word + '» оказалось шире основания башни.');
      }, 3000);
      return;
    }

    if (lastPlacedWidth !== null && ringWidth > lastPlacedWidth) {
      ringEl.classList.remove('anim-ring-shake');
      void ringEl.offsetWidth;
      ringEl.classList.add('anim-ring-shake');
      state.active = false;
      growBtn.disabled = true;
      setFeedback('Проигрыш! Кольцо «' + word + '» больше предыдущего.', false);
      state.roundTimeoutId = setTimeout(function () {
        ctx.endLevel(false, 'Кольцо «' + word + '» оказалось больше предыдущего кольца на башне.');
      }, 3000);
      return;
    }

    ringEl.setAttribute('data-placed', '1');
    ringEl.draggable = false;
    ringEl.className = 'ring lvl1-ring ' + ringEl.getAttribute('data-color') + ' anim-ring-drop';
    ringEl.style.position = 'static';
    ringEl.style.left = '';
    ringEl.style.top = '';
    ringEl.style.width = ringWidth + 'px';
    ringEl.style.cursor = 'default';
    towerRings.appendChild(ringEl);

    if (selectedRingEl === ringEl) {
      selectedRingEl = null;
    }
    lastPlacedWidth = ringWidth;
    nextExpectedIndex++;
    updateSizeBar();
    ctx.addScore(cfg.pointsOk);
    setFeedback('Верно! Слово «' + word + '» добавлено (+' + cfg.pointsOk + ' б.)', true);

    if (nextExpectedIndex >= targetWords.length) {
      updatePhraseOutput(true);
      state.active = false;
      growBtn.disabled = true;
      if (state.round >= cfg.rounds) {
        setFeedback('Все фразы уровня собраны!', true);
        state.roundTimeoutId = setTimeout(function () {
          ctx.endLevel(true, 'Вы собрали все фразы 1-го уровня.');
        }, 3000);
      } else {
        setFeedback('Фраза собрана! Переход к следующему раунду...', true);
        state.roundTimeoutId = setTimeout(function () {
          state.round++;
          ctx.updateHud();
          initLevel1Round(ctx);
        }, 3000);
      }
    } else {
      updatePhraseOutput(false);
    }
  }

  growBtn.addEventListener('mousedown', function (e) {
    e.preventDefault();
    startGrowing();
  });

  state.mouseUpHandler = function () {
    stopGrowing();
  };
  document.addEventListener('mouseup', state.mouseUpHandler);

  function isGrowKey(e) {
    return e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'Space' ||
      e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В';
  }

  state.keyDownHandler = function (e) {
    if (isGrowKey(e) && selectedRingEl && !e.repeat) {
      e.preventDefault();
      startGrowing();
    }
  };
  state.keyUpHandler = function (e) {
    if (isGrowKey(e)) {
      e.preventDefault();
      stopGrowing();
    }
  };
  document.addEventListener('keydown', state.keyDownHandler);
  document.addEventListener('keyup', state.keyUpHandler);

  var cols = 2;
  var rows = Math.ceil(poolItems.length / cols);
  var colorOffset = Math.floor(Math.random() * RING_COLOR_CLASSES.length);
  var poolW = pool.clientWidth || 420;
  var poolH = pool.clientHeight || 220;
  var ringH = 34;
  var usableH = Math.max(140, poolH - 18);
  var rowStep = Math.min(76, Math.floor(usableH / Math.max(rows, 1)));

  poolItems.forEach(function (word, idx) {
    var ring = document.createElement('div');
    var colorCls = RING_COLOR_CLASSES[(idx + colorOffset) % RING_COLOR_CLASSES.length];
    var initW = INIT_WIDTHS[Math.floor(Math.random() * INIT_WIDTHS.length)];

    ring.className = 'ring lvl1-ring ' + colorCls + ' lvl1-pool__ring';
    ring.textContent = word;
    ring.setAttribute('data-word', word);
    ring.setAttribute('data-color', colorCls);
    ring.setAttribute('data-width', String(initW));
    ring.draggable = true;

    var col = idx % cols;
    var row = Math.floor(idx / cols);
    var halfW = Math.floor(poolW / 2);
    var leftPx = col === 0
      ? (12 + Math.floor(Math.random() * 18))
      : (halfW + 6 + Math.floor(Math.random() * 16));
    leftPx = Math.max(8, Math.min(leftPx, poolW - initW - 10));
    var maxTop = Math.max(8, poolH - ringH - 8);
    var jitterY = rowStep > ringH + 8 ? Math.floor(Math.random() * Math.min(8, rowStep - ringH - 4)) : 0;
    var topPx = Math.min(maxTop, row * rowStep + 8 + jitterY);

    ring.style.left = leftPx + 'px';
    ring.style.top = topPx + 'px';
    ring.style.width = initW + 'px';

    ring.addEventListener('click', function () {
      selectRing(ring);
    });

    ring.addEventListener('dragstart', function (e) {
      selectRing(ring);
      draggedRingEl = ring;
      if (e.dataTransfer) {
        e.dataTransfer.setData('text/plain', word);
        e.dataTransfer.effectAllowed = 'move';
      }
    });

    pool.appendChild(ring);
  });

  towerWrap.addEventListener('dragover', function (e) {
    e.preventDefault();
    towerWrap.classList.add('is-drag-over');
  });

  towerWrap.addEventListener('dragleave', function () {
    towerWrap.classList.remove('is-drag-over');
  });

  towerWrap.addEventListener('drop', function (e) {
    e.preventDefault();
    towerWrap.classList.remove('is-drag-over');
    if (draggedRingEl) {
      tryPlaceRing(draggedRingEl);
      draggedRingEl = null;
    }
  });
}
