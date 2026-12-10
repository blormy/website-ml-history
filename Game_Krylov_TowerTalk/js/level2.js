'use strict';

function initLevel2Round(ctx) {
  var stageEl = ctx.stageEl;
  var cfg = ctx.cfg;
  var state = ctx.state;

  ctx.cleanupLevel();
  state.active = true;
  ctx.startTimer();
  stageEl.innerHTML = '';

  var taskList = cfg.lvl2Goal >= 7 ? LEVEL2_HARD_TASKS : LEVEL2_TASKS;
  var taskIdx = ctx.pickUniqueIndex(taskList.length, state.usedLevel2Idx);
  var task = taskList[taskIdx];
  var targetGoal = cfg.lvl2Goal || 5;

  var matchingPairs = [];
  var otherPairs = [];
  for (var wi = 0; wi < LEVEL2_WORDS.length; wi++) {
    for (var ci = 0; ci < RING_COLOR_CLASSES.length; ci++) {
      var pair = {
        wordObj: LEVEL2_WORDS[wi],
        colorCls: RING_COLOR_CLASSES[ci]
      };
      if (task.check(pair.wordObj, pair.colorCls)) {
        matchingPairs.push(pair);
      } else {
        otherPairs.push(pair);
      }
    }
  }

  var header = document.createElement('div');
  header.className = 'stage-header';
  header.innerHTML =
    '<div class="stage-header__task">' + task.title + ' (на башне: <span id="lvl2Count">0</span> / ' + targetGoal + ')</div>' +
    '<div class="stage-header__hint">Клик &mdash; поймать кольцо на башню &bull; ПКМ &mdash; отбросить лишнее &bull; Не ставьте кольцо больше нижнего</div>';
  stageEl.appendChild(header);

  var grid = document.createElement('div');
  grid.className = 'lvl2-grid';

  var arena = document.createElement('div');
  arena.className = 'lvl2-arena';

  var towerWrap = document.createElement('div');
  towerWrap.className = 'tower-wrap';
  towerWrap.innerHTML =
    '<div class="tower-rod"></div>' +
    '<div class="tower-rings" id="lvl2TowerRings"></div>' +
    '<div class="tower-base"></div>';

  grid.appendChild(arena);
  grid.appendChild(towerWrap);
  stageEl.appendChild(grid);

  var feedback = document.createElement('div');
  feedback.className = 'stage-feedback';
  stageEl.appendChild(feedback);

  var countSpan = document.getElementById('lvl2Count');
  var towerRings = document.getElementById('lvl2TowerRings');
  var caughtCount = 0;
  var lastPlacedWidth = null;
  var fallingItems = [];
  var lastFrameTime = performance.now();

  function setFeedback(text, isOk) {
    feedback.textContent = text;
    feedback.className = 'stage-feedback';
    void feedback.offsetWidth;
    feedback.className = 'stage-feedback ' + (isOk ? 'stage-feedback--ok' : 'stage-feedback--err');
  }

  function handleCatch(item) {
    if (!state.active || item.removed) {
      return;
    }
    item.removed = true;
    item.el.style.pointerEvents = 'none';

    if (!item.isMatch) {
      item.el.classList.remove('anim-ring-shake');
      void item.el.offsetWidth;
      item.el.classList.add('anim-ring-shake');
      setTimeout(function () {
        if (item.el.parentNode) {
          item.el.parentNode.removeChild(item.el);
        }
      }, 280);
      setFeedback('Ошибка: кольцо «' + item.wordObj.word + '» не подходит под условие (−' + cfg.pointsPenalty + ' б.)', false);
      ctx.applyPenalty(cfg.pointsPenalty, true);
      return;
    }

    if (lastPlacedWidth !== null && item.width > lastPlacedWidth) {
      item.el.classList.remove('anim-ring-shake');
      void item.el.offsetWidth;
      item.el.classList.add('anim-ring-shake');
      state.active = false;
      setFeedback('Проигрыш! Кольцо «' + item.wordObj.word + '» больше предыдущего на башне.', false);
      state.roundTimeoutId = setTimeout(function () {
        ctx.endLevel(false, 'Кольцо «' + item.wordObj.word + '» оказалось больше предыдущего кольца на башне.');
      }, 3000);
      return;
    }

    item.el.className = 'ring lvl2-ring ' + item.colorCls + ' anim-ring-drop';
    item.el.style.position = 'static';
    item.el.style.left = '';
    item.el.style.top = '';
    item.el.style.width = item.width + 'px';
    item.el.style.cursor = 'default';
    item.el.style.pointerEvents = '';
    towerRings.appendChild(item.el);

    lastPlacedWidth = item.width;
    caughtCount++;
    if (countSpan) {
      countSpan.textContent = String(caughtCount);
    }
    ctx.addScore(cfg.pointsOk);
    setFeedback('Поймано кольцо «' + item.wordObj.word + '» (+' + cfg.pointsOk + ' б.)', true);

    if (caughtCount >= targetGoal) {
      state.active = false;
      if (state.round >= cfg.rounds) {
        setFeedback('Все башни 2-го уровня собраны!', true);
        state.roundTimeoutId = setTimeout(function () {
          ctx.endLevel(true, 'Вы собрали все башни из падающих колец.');
        }, 3000);
      } else {
        setFeedback('Раунд завершён! Следующее правило...', true);
        state.roundTimeoutId = setTimeout(function () {
          state.round++;
          ctx.updateHud();
          initLevel2Round(ctx);
        }, 3000);
      }
    }
  }

  function pickSpawnLeft(arenaW, ringWidth) {
    var maxLeft = Math.max(10, arenaW - ringWidth - 10);
    var bestLeft = 10 + Math.floor(Math.random() * Math.max(1, maxLeft - 10));
    for (var attempt = 0; attempt < 5; attempt++) {
      var candidate = 10 + Math.floor(Math.random() * Math.max(1, maxLeft - 10));
      var overlap = false;
      for (var i = 0; i < fallingItems.length; i++) {
        var it = fallingItems[i];
        if (!it.removed && it.y < 60) {
          if (candidate < it.left + it.width + 8 && candidate + ringWidth + 8 > it.left) {
            overlap = true;
            break;
          }
        }
      }
      if (!overlap) {
        return candidate;
      }
      bestLeft = candidate;
    }
    return bestLeft;
  }

  function spawnRing() {
    if (!state.active) {
      return;
    }
    var chooseMatch = Math.random() < 0.56;
    var pool = chooseMatch ? matchingPairs : otherPairs;
    var pair = pool[Math.floor(Math.random() * pool.length)];
    var ringWidth = LEVEL2_WIDTHS[Math.floor(Math.random() * LEVEL2_WIDTHS.length)];
    var arenaW = arena.clientWidth || 440;
    var leftPx = pickSpawnLeft(arenaW, ringWidth);

    var ringEl = document.createElement('div');
    ringEl.className = 'ring lvl2-ring ' + pair.colorCls + ' lvl2-falling-ring';
    ringEl.textContent = pair.wordObj.word;
    ringEl.style.width = ringWidth + 'px';
    ringEl.style.left = leftPx + 'px';
    ringEl.style.top = '-44px';
    arena.appendChild(ringEl);

    var item = {
      el: ringEl,
      left: leftPx,
      width: ringWidth,
      y: -44,
      speed: (76 + Math.random() * 22) * cfg.speedMult,
      wordObj: pair.wordObj,
      colorCls: pair.colorCls,
      isMatch: task.check(pair.wordObj, pair.colorCls),
      removed: false
    };

    ringEl.addEventListener('click', function () {
      handleCatch(item);
    });

    ringEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      if (!state.active || item.removed) {
        return;
      }
      item.removed = true;
      item.el.style.pointerEvents = 'none';
      ringEl.classList.add('anim-ring-toss');
      setTimeout(function () {
        if (ringEl.parentNode) {
          ringEl.parentNode.removeChild(ringEl);
        }
      }, 280);

      if (!item.isMatch) {
        ctx.addScore(2);
        setFeedback('Лишнее кольцо «' + item.wordObj.word + '» отброшено (+2 б.)', true);
      } else {
        setFeedback('Ой! Вы отбросили подходящее кольцо «' + item.wordObj.word + '» (−2 б.)', false);
        ctx.applyPenalty(2, false);
      }
    });

    fallingItems.push(item);
  }

  spawnRing();
  state.spawnTimerId = setInterval(spawnRing, Math.round(800 / cfg.speedMult));

  function tick(now) {
    if (!state.active) {
      return;
    }
    var dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    var arenaHeight = arena.clientHeight || 410;

    for (var i = fallingItems.length - 1; i >= 0; i--) {
      var it = fallingItems[i];
      if (it.removed) {
        fallingItems.splice(i, 1);
        continue;
      }
      it.y += it.speed * dt;
      it.el.style.top = it.y + 'px';

      if (it.y > arenaHeight + 10) {
        it.removed = true;
        if (it.el.parentNode) {
          it.el.parentNode.removeChild(it.el);
        }
        fallingItems.splice(i, 1);
      }
    }

    if (state.active) {
      state.animFrameId = requestAnimationFrame(tick);
    }
  }

  state.animFrameId = requestAnimationFrame(tick);
}
