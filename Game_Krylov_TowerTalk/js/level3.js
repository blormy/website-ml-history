'use strict';

function initLevel3Round(ctx) {
  var stageEl = ctx.stageEl;
  var cfg = ctx.cfg;
  var state = ctx.state;

  ctx.cleanupLevel();
  state.active = true;
  ctx.startTimer();
  stageEl.innerHTML = '';

  var phraseIdx = ctx.pickUniqueIndex(LEVEL3_PHRASES.length, state.usedLevel3Idx);
  var phraseObj = LEVEL3_PHRASES[phraseIdx];
  var words = cfg.phraseLength === 3 ? phraseObj.words3.slice() : phraseObj.words4.slice();

  var targets = [];
  for (var t = 0; t < words.length; t++) {
    var baseW = words.length === 3 ? (225 - t * 50) : (240 - t * 42);
    var jitter = Math.floor(Math.random() * 13) - 6;
    targets.push({
      word: words[t],
      width: baseW + jitter,
      color: RING_COLOR_CLASSES[t % RING_COLOR_CLASSES.length]
    });
  }

  var currentTier = 0;
  var currentWidth = 60;
  var isGrowing = false;
  var lastFrame = 0;

  var header = document.createElement('div');
  header.className = 'stage-header';
  header.innerHTML =
    '<div class="stage-header__task">Вырастите кольца по пунктирным контурам (допуск: &plusmn;' + cfg.tolerance + ' px)</div>' +
    '<div class="stage-header__hint">Удерживайте кнопку или Пробел &bull; Наведите на готовые кольца для подсказки</div>';
  stageEl.appendChild(header);

  var grid = document.createElement('div');
  grid.className = 'lvl3-grid';

  var growBox = document.createElement('div');
  growBox.className = 'lvl3-grow-box';
  growBox.innerHTML =
    '<div class="lvl3-meter" id="lvl3Meter">Ярус 1 из ' + targets.length + ' &bull; Цель: ' + targets[0].width + ' px &bull; Сейчас: 60 px</div>' +
    '<div class="lvl3-grow-preview">' +
    '  <div class="ring lvl3-grow-ring ' + targets[0].color + '" id="lvl3GrowRing" style="width: 60px;">' + targets[0].word + '</div>' +
    '</div>' +
    '<button type="button" class="btn btn--primary lvl3-hold-btn" id="lvl3HoldBtn">Удерживать, чтобы растить</button>';

  var towerWrap = document.createElement('div');
  towerWrap.className = 'tower-wrap';
  towerWrap.innerHTML =
    '<div class="tower-rod"></div>' +
    '<div class="lvl3-target-slots" id="lvl3Slots"></div>' +
    '<div class="tower-base"></div>';

  grid.appendChild(growBox);
  grid.appendChild(towerWrap);
  stageEl.appendChild(grid);

  var phraseOut = document.createElement('div');
  phraseOut.className = 'phrase-output';
  phraseOut.innerHTML = '<span style="color: var(--color-text-muted); font-weight: 500;">Слова башни появятся после сборки всех ярусов...</span>';
  stageEl.appendChild(phraseOut);

  var feedback = document.createElement('div');
  feedback.className = 'stage-feedback';
  stageEl.appendChild(feedback);

  var meterEl = document.getElementById('lvl3Meter');
  var growRingEl = document.getElementById('lvl3GrowRing');
  var holdBtn = document.getElementById('lvl3HoldBtn');
  var slotsWrap = document.getElementById('lvl3Slots');

  var slotEls = [];
  for (var s = 0; s < targets.length; s++) {
    var slot = document.createElement('div');
    slot.className = 'lvl3-slot' + (s === 0 ? ' is-current' : '');
    slot.style.width = targets[s].width + 'px';
    slot.textContent = targets[s].word + ' (' + targets[s].width + ' px)';
    slotsWrap.appendChild(slot);
    slotEls.push(slot);
  }

  function setFeedback(text, isOk) {
    feedback.textContent = text;
    feedback.className = 'stage-feedback';
    void feedback.offsetWidth;
    feedback.className = 'stage-feedback ' + (isOk ? 'stage-feedback--ok' : 'stage-feedback--err');
  }

  function refreshPreview() {
    var target = targets[currentTier];
    if (!target) {
      return;
    }
    growRingEl.style.width = Math.round(currentWidth) + 'px';
    growRingEl.textContent = target.word;
    growRingEl.className = 'ring lvl3-grow-ring ' + target.color;
    meterEl.innerHTML = 'Ярус ' + (currentTier + 1) + ' из ' + targets.length +
      ' &bull; Цель: ' + target.width + ' px &bull; Сейчас: ' + Math.round(currentWidth) + ' px';
  }

  function resetPreviewWidth() {
    currentWidth = 60;
    refreshPreview();
  }

  function stopGrowingAndCheck() {
    if (!isGrowing) {
      return;
    }
    isGrowing = false;
    holdBtn.classList.remove('is-holding');
    if (state.animFrameId) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }

    if (!state.active || currentTier >= targets.length) {
      return;
    }

    var target = targets[currentTier];
    var diff = Math.abs(Math.round(currentWidth) - target.width);

    if (diff <= cfg.tolerance) {
      var accuracy = Math.max(0, Math.round(100 - (diff / target.width) * 100));
      var bonus = accuracy >= 92 ? 5 : 0;
      var slot = slotEls[currentTier];

      slot.className = 'lvl3-slot is-filled';
      slot.textContent = '';

      var placedRing = document.createElement('div');
      placedRing.className = 'ring ' + target.color + ' anim-ring-drop';
      placedRing.style.width = Math.round(currentWidth) + 'px';
      placedRing.textContent = target.word;
      placedRing.style.position = 'relative';

      (function (tierNum, accVal, ringNode) {
        var tipEl = null;
        ringNode.addEventListener('mouseenter', function () {
          tipEl = document.createElement('div');
          tipEl.className = 'lvl3-tooltip';
          tipEl.textContent = 'Ярус ' + tierNum + ' • Точность: ' + accVal + '%';
          ringNode.appendChild(tipEl);
        });
        ringNode.addEventListener('mouseleave', function () {
          if (tipEl && tipEl.parentNode) {
            tipEl.parentNode.removeChild(tipEl);
            tipEl = null;
          }
        });
      })(currentTier + 1, accuracy, placedRing);

      slot.appendChild(placedRing);

      ctx.addScore(cfg.pointsOk + bonus);
      setFeedback('Точно! Точность ' + accuracy + '% (+' + (cfg.pointsOk + bonus) + ' б.)', true);

      currentTier++;
      if (currentTier >= targets.length) {
        phraseOut.textContent = words.join(' ');
        holdBtn.disabled = true;
        growRingEl.style.visibility = 'hidden';

        if (state.round >= cfg.rounds) {
          state.active = false;
          setFeedback('Все башни уровня построены!', true);
          state.roundTimeoutId = setTimeout(function () {
            ctx.endLevel(true, 'Поздравляем! Вы построили и озвучили все башни.');
          }, 3000);
        } else {
          state.active = false;
          setFeedback('Башня собрана! Следующий раунд...', true);
          state.roundTimeoutId = setTimeout(function () {
            state.round++;
            ctx.updateHud();
            initLevel3Round(ctx);
          }, 3000);
        }
      } else {
        slotEls[currentTier].classList.add('is-current');
        resetPreviewWidth();
      }
    } else {
      growRingEl.classList.remove('anim-ring-shake');
      void growRingEl.offsetWidth;
      growRingEl.classList.add('anim-ring-shake');
      var hintDir = currentWidth < target.width ? 'слишком узкое' : 'слишком широкое';
      setFeedback('Промах (' + hintDir + ': ' + Math.round(currentWidth) + ' px вместо ' + target.width + ' px, −' + cfg.pointsPenalty + ' б.)', false);
      resetPreviewWidth();
      ctx.applyPenalty(cfg.pointsPenalty, true);
    }
  }

  function growStep(now) {
    if (!isGrowing || !state.active) {
      return;
    }
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    currentWidth += 110 * cfg.speedMult * dt;
    refreshPreview();

    if (currentWidth >= 305) {
      stopGrowingAndCheck();
      return;
    }
    state.animFrameId = requestAnimationFrame(growStep);
  }

  function startGrowing() {
    if (!state.active || isGrowing || currentTier >= targets.length) {
      return;
    }
    isGrowing = true;
    holdBtn.classList.add('is-holding');
    lastFrame = performance.now();
    state.animFrameId = requestAnimationFrame(growStep);
  }

  holdBtn.addEventListener('mousedown', function (e) {
    e.preventDefault();
    startGrowing();
  });
  growRingEl.addEventListener('mousedown', function (e) {
    e.preventDefault();
    startGrowing();
  });

  state.mouseUpHandler = function () {
    stopGrowingAndCheck();
  };
  document.addEventListener('mouseup', state.mouseUpHandler);

  state.keyDownHandler = function (e) {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      startGrowing();
    }
  };
  state.keyUpHandler = function (e) {
    if (e.code === 'Space') {
      e.preventDefault();
      stopGrowingAndCheck();
    }
  };
  document.addEventListener('keydown', state.keyDownHandler);
  document.addEventListener('keyup', state.keyUpHandler);
}

