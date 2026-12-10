'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var session = getSession();
  var navPlayerName = document.getElementById('navPlayerName');
  var navStartLink = document.getElementById('navStartLink');
  var navRatingLink = document.getElementById('navRatingLink');
  var stageEl = document.getElementById('gameStage');

  if (!session || !session.playerName) {
    stageEl.innerHTML =
      '<div class="stage-overlay">' +
      '<div class="stage-overlay__title">Игрок не авторизован</div>' +
      '<p class="stage-overlay__text">Для начала игры введите имя и выберите сложность на стартовой странице.</p>' +
      '<div class="stage-overlay__actions">' +
      '<a href="../index.html" class="btn btn--primary">На главную страницу</a>' +
      '</div></div>';
    return;
  }

  var qStr = buildSessionQuery(session);
  if (navPlayerName) {
    navPlayerName.textContent = session.playerName;
  }
  if (navStartLink) {
    navStartLink.href = '../index.html' + qStr;
  }
  if (navRatingLink) {
    navRatingLink.href = 'rating.html' + qStr;
  }

  var cfg = DIFFICULTY_CONFIG[session.difficulty] || DIFFICULTY_CONFIG.easy;

  var hudRound = document.getElementById('hudRound');
  var hudTimer = document.getElementById('hudTimer');
  var hudTimerFill = document.getElementById('hudTimerFill');
  var hudScore = document.getElementById('hudScore');
  var hudPenalties = document.getElementById('hudPenalties');
  var hudLives = document.getElementById('hudLives');
  var hudDifficulty = document.getElementById('hudDifficulty');
  var levelTabs = document.querySelectorAll('.level-tab');
  var memoBox = document.getElementById('gameMemo');
  var memoBtn = document.getElementById('btnMemo');
  var finishLevelBtn = document.getElementById('btnFinishLevel');
  var finishGameBtn = document.getElementById('btnFinishGame');
  var toggleSiteNavBtn = document.getElementById('btnToggleSiteNav');

  if (toggleSiteNavBtn) {
    toggleSiteNavBtn.addEventListener('click', function () {
      var isOpen = document.body.classList.toggle('is-site-nav-open');
      toggleSiteNavBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggleSiteNavBtn.textContent = isOpen ? 'Свернуть меню ▴' : 'Меню сайта ▾';
    });
  }

  var state = {
    level: 1,
    round: 1,
    score: 0,
    penalties: 0,
    lives: 3,
    timeLeft: cfg.timeLimit,
    active: false,
    passed: { 1: false, 2: false, 3: false },
    timerId: null,
    roundTimeoutId: null,
    spawnTimerId: null,
    animFrameId: null,
    keyDownHandler: null,
    keyUpHandler: null,
    mouseUpHandler: null,
    usedLevel1Idx: [],
    usedLevel2Idx: [],
    usedLevel3Idx: []
  };

  var LEVEL_MEMOS = {
    1: '<strong>Уровень 1 — Собери фразу:</strong> Нажмите на кольцо слева, чтобы выбрать его, затем зажмите клавишу D (или &rarr;, Пробел, либо кнопку слева), чтобы плавно увеличить ширину. Уменьшить нельзя. Перенесите кольцо на башню в правильном порядке; если оно шире основания башни или больше стоящего ниже — сразу проигрыш.',
    2: '<strong>Уровень 2 — Падающие кольца:</strong> Башня стоит справа неподвижно. Слева падают кольца разных цветов и размеров: левый клик ловит кольцо на башню, ПКМ отбрасывает лишнее. Выбирайте кольца по заданию и не ставьте кольцо больше уже стоящего ниже — иначе сразу проигрыш.',
    3: '<strong>Уровень 3 — Вырасти башню:</strong> Удерживайте кнопку роста или клавишу Пробел, чтобы кольцо достигло пунктирного контура нужной ширины, и отпустите. Наведите мышь на установленные кольца, чтобы увидеть точность.'
  };

  if (hudDifficulty) {
    hudDifficulty.textContent = cfg.label;
  }

  function cleanupLevel() {
    state.active = false;
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.roundTimeoutId) {
      clearTimeout(state.roundTimeoutId);
      state.roundTimeoutId = null;
    }
    if (state.spawnTimerId) {
      clearInterval(state.spawnTimerId);
      state.spawnTimerId = null;
    }
    if (state.animFrameId) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
    if (state.keyDownHandler) {
      document.removeEventListener('keydown', state.keyDownHandler);
      state.keyDownHandler = null;
    }
    if (state.keyUpHandler) {
      document.removeEventListener('keyup', state.keyUpHandler);
      state.keyUpHandler = null;
    }
    if (state.mouseUpHandler) {
      document.removeEventListener('mouseup', state.mouseUpHandler);
      state.mouseUpHandler = null;
    }
  }

  function formatTime(sec) {
    var s = Math.max(0, sec);
    var min = Math.floor(s / 60);
    var rem = s % 60;
    return (min < 10 ? '0' : '') + min + ':' + (rem < 10 ? '0' : '') + rem;
  }

  function updateHud() {
    if (hudRound) {
      hudRound.textContent = state.round + ' / ' + cfg.rounds;
    }
    if (hudTimer) {
      hudTimer.textContent = formatTime(state.timeLeft);
    }
    if (hudTimerFill) {
      var pct = Math.max(0, Math.min(100, Math.round((state.timeLeft / cfg.timeLimit) * 100)));
      hudTimerFill.style.width = pct + '%';
      if (state.timeLeft <= 10) {
        hudTimerFill.classList.add('is-low');
      } else {
        hudTimerFill.classList.remove('is-low');
      }
    }
    if (hudScore) {
      hudScore.textContent = state.score;
    }
    if (hudPenalties) {
      hudPenalties.textContent = state.penalties;
    }
    if (hudLives) {
      var hearts = '';
      for (var i = 0; i < 3; i++) {
        hearts += i < state.lives ? '♥' : '♡';
      }
      hudLives.textContent = hearts;
    }

    levelTabs.forEach(function (tab) {
      var lvl = parseInt(tab.getAttribute('data-level'), 10);
      tab.classList.toggle('is-active', lvl === state.level);
      tab.classList.toggle('is-passed', !!state.passed[lvl]);

      var unlocked = lvl === 1 || state.passed[lvl - 1] || session.teacherMode;
      tab.disabled = !unlocked;
    });

    if (memoBox) {
      memoBox.innerHTML = LEVEL_MEMOS[state.level] || '';
    }
  }

  function addScore(points) {
    state.score += points;
    if (state.score < 0) {
      state.score = 0;
    }
    updateHud();
  }

  function applyPenalty(points, loseLife) {
    state.penalties += points;
    state.score = Math.max(0, state.score - points);
    if (loseLife) {
      state.lives = Math.max(0, state.lives - 1);
    }
    updateHud();
    if (loseLife && state.lives <= 0) {
      endLevel(false, 'Закончились попытки на уровне.');
    }
  }

  function countPassedLevels() {
    var count = 0;
    for (var k = 1; k <= 3; k++) {
      if (state.passed[k]) {
        count++;
      }
    }
    return count;
  }

  function saveGameToRating(statusLabel) {
    var record = {
      id: Date.now(),
      playerName: session.playerName,
      difficulty: session.difficulty,
      difficultyLabel: cfg.label,
      score: state.score,
      penalties: state.penalties,
      levelsPassed: countPassedLevels(),
      status: statusLabel,
      dateIso: new Date().toISOString()
    };
    addRatingRecord(record);
    session.lastGame = record;
    saveSession(session);
    return record;
  }

  function goToRating(statusLabel) {
    cleanupLevel();
    saveGameToRating(statusLabel);
    window.location.href = 'rating.html' + buildSessionQuery(session);
  }

  function startTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
    }
    state.timerId = setInterval(function () {
      if (!state.active) {
        return;
      }
      state.timeLeft--;
      updateHud();
      if (state.timeLeft <= 0) {
        endLevel(false, 'Время на прохождение уровня вышло.');
      }
    }, 1000);
  }

  function endLevel(success, reasonText) {
    if (!state.active && !reasonText) {
      return;
    }
    cleanupLevel();

    var bonus = 0;
    if (success) {
      state.passed[state.level] = true;
      bonus = Math.floor(state.timeLeft / 5);
      state.score += bonus;
    }
    updateHud();

    var allDone = state.passed[1] && state.passed[2] && state.passed[3];
    var titleText = success
      ? 'Уровень ' + state.level + ' пройден!'
      : 'Уровень ' + state.level + ' завершён';
    var descText = reasonText + (bonus > 0 ? ' Бонус за скорость: +' + bonus + ' б.' : '') +
      ' Текущий счёт: ' + state.score + ' б.';

    var actionsHtml = '';
    if (success && state.level < 3) {
      actionsHtml += '<button type="button" class="btn btn--primary" id="btnNextLevel">Перейти на уровень ' + (state.level + 1) + '</button>';
    }
    if (allDone || (success && state.level === 3)) {
      actionsHtml += '<button type="button" class="btn btn--primary" id="btnSaveAndFinish">Перейти к рейтингу</button>';
    }
    actionsHtml += '<button type="button" class="btn btn--secondary" id="btnRetryLevel">Пройти уровень заново</button>';
    if (!allDone && !(success && state.level === 3)) {
      actionsHtml += '<button type="button" class="btn btn--secondary" id="btnSaveEarly">Сохранить в рейтинг</button>';
    }

    var overlay = document.createElement('div');
    overlay.className = 'stage-overlay';
    overlay.innerHTML =
      '<div class="stage-overlay__title">' + titleText + '</div>' +
      '<p class="stage-overlay__text">' + descText + '</p>' +
      '<div class="stage-overlay__actions">' + actionsHtml + '</div>';

    stageEl.appendChild(overlay);

    var nextBtn = document.getElementById('btnNextLevel');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        startLevel(state.level + 1);
      });
    }

    var retryBtn = document.getElementById('btnRetryLevel');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        startLevel(state.level);
      });
    }

    var saveFinishBtn = document.getElementById('btnSaveAndFinish');
    if (saveFinishBtn) {
      saveFinishBtn.addEventListener('click', function () {
        goToRating('Победа');
      });
    }

    var saveEarlyBtn = document.getElementById('btnSaveEarly');
    if (saveEarlyBtn) {
      saveEarlyBtn.addEventListener('click', function () {
        goToRating('Завершено');
      });
    }
  }

  function pickUniqueIndex(arrLen, usedArr) {
    if (usedArr.length >= arrLen) {
      usedArr.length = 0;
    }
    var candidates = [];
    for (var i = 0; i < arrLen; i++) {
      if (usedArr.indexOf(i) === -1) {
        candidates.push(i);
      }
    }
    var chosen = candidates[Math.floor(Math.random() * candidates.length)];
    usedArr.push(chosen);
    return chosen;
  }

  var levelCtx = {
    stageEl: stageEl,
    cfg: cfg,
    state: state,
    cleanupLevel: cleanupLevel,
    startTimer: startTimer,
    updateHud: updateHud,
    addScore: addScore,
    applyPenalty: applyPenalty,
    endLevel: endLevel,
    pickUniqueIndex: pickUniqueIndex
  };

  function startLevel(levelNum) {
    cleanupLevel();
    state.level = levelNum;
    state.round = 1;
    state.lives = 3;
    state.timeLeft = cfg.timeLimit;
    state.active = true;
    updateHud();

    if (levelNum === 1) {
      startTimer();
      initLevel1Round(levelCtx);
    } else if (levelNum === 2) {
      initLevel2Round(levelCtx);
    } else if (levelNum === 3) {
      initLevel3Round(levelCtx);
    }
  }

  levelTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var lvl = parseInt(tab.getAttribute('data-level'), 10);
      if (!tab.disabled) {
        startLevel(lvl);
      }
    });
  });

  if (memoBtn && memoBox) {
    memoBtn.addEventListener('click', function () {
      memoBox.classList.toggle('is-visible');
    });
  }

  if (finishLevelBtn) {
    finishLevelBtn.addEventListener('click', function () {
      if (state.active) {
        endLevel(false, 'Уровень завершён пользователем досрочно.');
      }
    });
  }

  if (finishGameBtn) {
    finishGameBtn.addEventListener('click', function () {
      goToRating('Завершено');
    });
  }

  startLevel(1);
});
