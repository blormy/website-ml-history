'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var session = getSession();
  var navPlayerName = document.getElementById('navPlayerName');
  var navStartLink = document.getElementById('navStartLink');
  var navGameLink = document.getElementById('navGameLink');
  var lastGameBox = document.getElementById('lastGameSummary');
  var tbody = document.getElementById('ratingBody');
  var emptyBox = document.getElementById('ratingEmpty');
  var tableWrap = document.getElementById('ratingTableWrap');
  var sortSelect = document.getElementById('ratingSort');
  var filterSelect = document.getElementById('ratingFilter');
  var clearBtn = document.getElementById('btnClearRating');
  var playAgainBtn = document.getElementById('btnPlayAgain');
  var changePlayerBtn = document.getElementById('btnChangePlayer');

  if (session && session.playerName) {
    var qStr = buildSessionQuery(session);
    if (navPlayerName) {
      navPlayerName.textContent = session.playerName;
    }
    if (navStartLink) {
      navStartLink.href = '../index.html' + qStr;
    }
    if (navGameLink) {
      navGameLink.href = 'game.html' + qStr;
    }

    if (session.lastGame && lastGameBox) {
      var lg = session.lastGame;
      lastGameBox.style.display = 'block';
      lastGameBox.innerHTML =
        '<div class="rating-summary__title">Итог последней игры — ' + lg.playerName + ' (' + lg.status + ')</div>' +
        '<p class="rating-summary__text">' +
        'Сложность: <strong>' + lg.difficultyLabel + '</strong> &bull; ' +
        'Пройдено уровней: <strong>' + lg.levelsPassed + ' из 3</strong> &bull; ' +
        'Итоговые баллы: <strong>' + lg.score + '</strong> &bull; ' +
        'Штрафы: <strong>' + lg.penalties + '</strong>' +
        '</p>';
    }
  }

  function formatDate(isoStr) {
    if (!isoStr) {
      return '—';
    }
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) {
      return '—';
    }
    var dd = (d.getDate() < 10 ? '0' : '') + d.getDate();
    var mm = (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1);
    var hh = (d.getHours() < 10 ? '0' : '') + d.getHours();
    var mi = (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    return dd + '.' + mm + '.' + d.getFullYear() + ' ' + hh + ':' + mi;
  }

  function renderTable() {
    var allRecords = getRating();
    var filterVal = filterSelect ? filterSelect.value : 'all';
    var sortVal = sortSelect ? sortSelect.value : 'score_desc';

    var filtered = allRecords.filter(function (rec) {
      if (filterVal === 'all') {
        return true;
      }
      return rec.difficulty === filterVal;
    });

    filtered.sort(function (a, b) {
      if (sortVal === 'score_desc') {
        return (b.score || 0) - (a.score || 0);
      }
      if (sortVal === 'date_desc') {
        return new Date(b.dateIso || 0).getTime() - new Date(a.dateIso || 0).getTime();
      }
      if (sortVal === 'name_asc') {
        return (a.playerName || '').localeCompare(b.playerName || '', 'ru');
      }
      return 0;
    });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
      tableWrap.style.display = 'none';
      emptyBox.style.display = 'block';
      return;
    }

    tableWrap.style.display = 'block';
    emptyBox.style.display = 'none';

    var lastId = session && session.lastGame ? session.lastGame.id : null;

    filtered.forEach(function (rec, idx) {
      var tr = document.createElement('tr');
      if (lastId && rec.id === lastId) {
        tr.className = 'rating-row--current';
      }

      var cells = [
        String(idx + 1),
        rec.playerName || 'Гость',
        rec.difficultyLabel || rec.difficulty || '—',
        (rec.levelsPassed || 0) + ' / 3',
        String(rec.score || 0),
        String(rec.penalties || 0),
        rec.status || '—',
        formatDate(rec.dateIso)
      ];

      cells.forEach(function (text) {
        var td = document.createElement('td');
        td.textContent = text;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', renderTable);
  }
  if (filterSelect) {
    filterSelect.addEventListener('change', renderTable);
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (window.confirm('Очистить всю таблицу рейтинга?')) {
        clearRating();
        renderTable();
      }
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener('click', function () {
      if (session && session.playerName) {
        window.location.href = 'game.html' + buildSessionQuery(session);
      } else {
        window.location.href = '../index.html';
      }
    });
  }

  if (changePlayerBtn) {
    changePlayerBtn.addEventListener('click', function () {
      window.location.href = '../index.html';
    });
  }

  renderTable();
});

