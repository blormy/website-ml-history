'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var playerInput = document.getElementById('playerName');
  var nameError = document.getElementById('nameError');
  var diffButtons = document.querySelectorAll('.difficulty-btn');
  var diffInfo = document.getElementById('difficultyInfo');
  var teacherCheckbox = document.getElementById('teacherMode');
  var startForm = document.getElementById('startForm');
  var navPlayerName = document.getElementById('navPlayerName');
  var navGameLink = document.getElementById('navGameLink');
  var navRatingLink = document.getElementById('navRatingLink');
  var formRatingLink = document.getElementById('formRatingLink');

  var selectedDiff = 'easy';

  function renderDifficultyInfo(diffKey) {
    var cfg = DIFFICULTY_CONFIG[diffKey] || DIFFICULTY_CONFIG.easy;
    diffInfo.innerHTML =
      '<strong>Параметры уровня «' + cfg.label + '»:</strong> ' +
      'время на уровень — ' + cfg.timeLimit + ' сек., ' +
      'раундов — ' + cfg.rounds + ', ' +
      'за верное действие — +' + cfg.pointsOk + ' б., ' +
      'штраф — −' + cfg.pointsPenalty + ' б.';
  }

  function selectDifficulty(diffKey) {
    if (!DIFFICULTY_CONFIG[diffKey]) {
      diffKey = 'easy';
    }
    selectedDiff = diffKey;
    diffButtons.forEach(function (btn) {
      if (btn.getAttribute('data-diff') === diffKey) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });
    renderDifficultyInfo(diffKey);
  }

  var existingSession = getSession();
  if (existingSession) {
    if (existingSession.playerName) {
      playerInput.value = existingSession.playerName;
      navPlayerName.textContent = existingSession.playerName;
      var q = buildSessionQuery(existingSession);
      if (navGameLink) {
        navGameLink.href = 'pages/game.html' + q;
      }
      if (navRatingLink) {
        navRatingLink.href = 'pages/rating.html' + q;
      }
      if (formRatingLink) {
        formRatingLink.href = 'pages/rating.html' + q;
      }
    }
    if (existingSession.difficulty) {
      selectedDiff = existingSession.difficulty;
    }
    if (existingSession.teacherMode && teacherCheckbox) {
      teacherCheckbox.checked = true;
    }
  }

  selectDifficulty(selectedDiff);

  diffButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectDifficulty(btn.getAttribute('data-diff'));
    });
  });

  var accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(function (header) {
    header.addEventListener('click', function () {
      var content = header.nextElementSibling;
      var isCurrentlyActive = content.classList.contains('active');

      accordionHeaders.forEach(function (other) {
        other.classList.remove('is-open');
        if (other.nextElementSibling) {
          other.nextElementSibling.classList.remove('active');
        }
      });

      if (!isCurrentlyActive) {
        header.classList.add('is-open');
        content.classList.add('active');
      }
    });
  });

  startForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var cleanName = sanitizeName(playerInput.value);

    if (cleanName.length < 2) {
      nameError.textContent = 'Введите имя длиной от 2 до 20 символов.';
      playerInput.focus();
      return;
    }
    if (cleanName.length > 20) {
      nameError.textContent = 'Имя не должно быть длиннее 20 символов.';
      playerInput.focus();
      return;
    }

    nameError.textContent = '';

    var session = {
      playerName: cleanName,
      difficulty: selectedDiff,
      teacherMode: teacherCheckbox ? teacherCheckbox.checked : false,
      lastGame: existingSession && existingSession.lastGame ? existingSession.lastGame : null
    };

    saveSession(session);
    window.location.href = 'pages/game.html' + buildSessionQuery(session);
  });
});

