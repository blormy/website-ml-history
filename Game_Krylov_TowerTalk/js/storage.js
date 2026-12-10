'use strict';

var STORAGE_SESSION_KEY = 'krylov_towertalk_session';
var STORAGE_RATING_KEY = 'krylov_towertalk_rating';

function sanitizeName(raw) {
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim();
}

function readJsonStorage(key, fallbackValue) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) {
      return fallbackValue;
    }
    var parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallbackValue;
  } catch (err) {
    return fallbackValue;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

function parseQuerySession() {
  var search = window.location.search;
  if (!search || search.length < 2) {
    return null;
  }
  var params = new URLSearchParams(search);
  var player = sanitizeName(params.get('player') || '');
  if (!player) {
    return null;
  }
  var diff = params.get('diff') || 'easy';
  if (diff !== 'easy' && diff !== 'medium' && diff !== 'hard') {
    diff = 'easy';
  }
  var teacher = params.get('teacher') === '1';
  return {
    playerName: player,
    difficulty: diff,
    teacherMode: teacher,
    lastGame: null
  };
}

function getSession() {
  var saved = readJsonStorage(STORAGE_SESSION_KEY, null);
  var fromQuery = parseQuerySession();

  if (saved && saved.playerName) {
    if (fromQuery) {
      var changed =
        fromQuery.playerName !== saved.playerName ||
        fromQuery.difficulty !== saved.difficulty ||
        fromQuery.teacherMode !== saved.teacherMode;
      if (changed) {
        var merged = {
          playerName: fromQuery.playerName,
          difficulty: fromQuery.difficulty,
          teacherMode: fromQuery.teacherMode,
          lastGame: fromQuery.playerName === saved.playerName ? (saved.lastGame || null) : null
        };
        saveSession(merged);
        return merged;
      }
    }
    return saved;
  }

  if (fromQuery) {
    saveSession(fromQuery);
    return fromQuery;
  }

  return null;
}

function saveSession(session) {
  return writeJsonStorage(STORAGE_SESSION_KEY, session);
}

function getRating() {
  var list = readJsonStorage(STORAGE_RATING_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveRating(list) {
  return writeJsonStorage(STORAGE_RATING_KEY, list);
}

function addRatingRecord(record) {
  var list = getRating();
  list.push(record);
  saveRating(list);
  return list;
}

function clearRating() {
  try {
    localStorage.removeItem(STORAGE_RATING_KEY);
  } catch (err) {
  }
}

function buildSessionQuery(session) {
  if (!session || !session.playerName) {
    return '';
  }
  var params = new URLSearchParams();
  params.set('player', session.playerName);
  params.set('diff', session.difficulty || 'easy');
  params.set('teacher', session.teacherMode ? '1' : '0');
  return '?' + params.toString();
}

