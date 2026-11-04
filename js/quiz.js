'use strict';

var questions = [
    {
        text: 'А голос у него был не такой, как у почтальона Печкина, дохленький. У Гаврюши голосище был, как у электрички. Он _____ _____ на ноги поднимал.',
        answers: [
            {
                text: 'Пол деревни, за раз',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Полдеревни, зараз',
                isCorrect: true,
                explanation: 'Правильно! Раздельно существительное будет писаться в случае наличия дополнительного слова между существительным и частицей. Правильный ответ: полдеревни пишется слитно. Зараз (ударение на второй слог) — это обстоятельственное наречие, пишется слитно. Означает быстро, одним махом.'
            },
            {
                text: 'Пол-деревни, за раз',
                isCorrect: false,
                explanation: ''
            }
        ]
    },
    {
        text: 'А эти слова как пишутся?',
        answers: [
            {
                text: 'Капуччино и эспрессо',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Каппуччино и экспресо',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Капучино и эспрессо',
                isCorrect: true,
                explanation: 'Конечно! По орфографическим нормам русского языка единственно верным написанием будут «капучино» и «эспрессо».'
            }
        ]
    },
    {
        text: 'Как нужно писать?',
        answers: [
            {
                text: 'Черезчур',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Черес-чур',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Чересчур',
                isCorrect: true,
                explanation: 'Да! Это слово появилось от соединения предлога «через» и древнего слова «чур», которое означает «граница», «край». Но слово претерпело изменения, так что правильное написание учим наизусть — «чересчур».'
            }
        ]
    },
    {
        text: 'Где допущена ошибка?',
        answers: [
            {
                text: 'Аккордеон',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Белиберда',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Эпелепсия',
                isCorrect: true,
                explanation: 'Верно! Это слово пишется так: «эпИлепсия».'
            }
        ]
    },
    {
        text: 'В каких предложениях слово «одевать» употреблено правильно с точки зрения литературной нормы?»',
        answers: [
            {
                text: 'Мама одевает ребёнка перед прогулкой.',
                isCorrect: true,
                explanation: 'Правильно. Глагол «одевать» — переходный: он употребляется, когда кто-то одевает кого-то другого (ребёнка, клиента).'
            },
            {
                text: 'Он одевает пальто и выходит на улицу.',
                isCorrect: false,
                explanation: ''
            },
            {
                text: 'Стилист одевает клиента перед фотосессией.',
                isCorrect: true,
                explanation: 'Правильно. Глагол «одевать» — переходный: он употребляется, когда кто-то одевает кого-то другого (ребёнка, клиента).'
            },
            {
                text: 'Она одевает шапку и бежит на работу',
                isCorrect: false,
                explanation: ''
            }
        ]
    }
];

function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = copy[i];
        copy[i] = copy[j];
        copy[j] = temp;
    }
    return copy;
}

var shuffledQuestions = shuffleArray(questions);
for (var qIdx = 0; qIdx < shuffledQuestions.length; qIdx++) {
    shuffledQuestions[qIdx].shuffledAnswers = shuffleArray(shuffledQuestions[qIdx].answers);
}

var currentQuestionIndex = 0;
var correctCount = 0;
var isAnswering = false;

var questionsRow = document.getElementById('quiz-questions-row');
var answersArea = document.getElementById('quiz-answers-area');
var statusContainer = document.getElementById('quiz-status');
var statsContainer = document.getElementById('quiz-stats');
var reviewArea = document.getElementById('quiz-review-area');

var questionElements = [];

function renderCurrentQuestion() {
    isAnswering = false;
    answersArea.innerHTML = '';

    var qData = shuffledQuestions[currentQuestionIndex];

    var qBlock = document.createElement('div');
    qBlock.className = 'quiz-question';

    var textElem = document.createElement('div');
    textElem.className = 'quiz-question-text';
    textElem.innerHTML = (currentQuestionIndex + 1) + '. ' + qData.text;

    var markerElem = document.createElement('div');
    markerElem.className = 'quiz-marker';

    qBlock.appendChild(textElem);
    qBlock.appendChild(markerElem);

    questionsRow.appendChild(qBlock);
    questionElements.push(qBlock);

    var offset = qBlock.offsetLeft - questionsRow.offsetLeft;
    answersArea.style.marginLeft = (offset > 0 ? offset : 0) + 'px';

    var ansList = qData.shuffledAnswers;
    var currentAnswerElements = [];

    for (var j = 0; j < ansList.length; j++) {
        (function(index) {
            var ans = ansList[index];
            var ansBlock = document.createElement('div');
            ansBlock.className = 'quiz-answer';
            ansBlock.innerHTML = ans.text;

            ansBlock.addEventListener('click', function() {
                if (isAnswering) {
                    return;
                }
                isAnswering = true;

                ansBlock.className = ansBlock.className + ' quiz-answer--clicked';

                if (ans.isCorrect) {
                    correctCount++;
                    markerElem.innerHTML = '✔';
                    markerElem.className = 'quiz-marker quiz-marker--correct';

                    ansBlock.className = ansBlock.className + ' quiz-answer--expanded';
                    if (ans.explanation) {
                        ansBlock.innerHTML = ans.text + '<br><br>' + ans.explanation;
                    }

                    var delayIdx = 0;
                    for (var k = 0; k < currentAnswerElements.length; k++) {
                        if (k !== index) {
                            currentAnswerElements[k].className = currentAnswerElements[k].className + ' quiz-answer--move-down quiz-answer--delay-' + delayIdx;
                            delayIdx++;
                        }
                    }

                    setTimeout(function() {
                        ansBlock.className = ansBlock.className + ' quiz-answer--move-down';
                        setTimeout(function() {
                            advanceQuestion();
                        }, 600);
                    }, 2000);
                } else {
                    markerElem.innerHTML = '❌';
                    markerElem.className = 'quiz-marker quiz-marker--incorrect';

                    setTimeout(function() {
                        for (var m = 0; m < currentAnswerElements.length; m++) {
                            currentAnswerElements[m].className = currentAnswerElements[m].className + ' quiz-answer--move-down quiz-answer--delay-' + m;
                        }
                        setTimeout(function() {
                            advanceQuestion();
                        }, 1200);
                    }, 1000);
                }
            });

            answersArea.appendChild(ansBlock);
            currentAnswerElements.push(ansBlock);
        })(j);
    }
}

function advanceQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < shuffledQuestions.length) {
        renderCurrentQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    answersArea.innerHTML = '';
    answersArea.style.marginLeft = '0px';

    statusContainer.innerHTML = 'Вопросы закончились';
    statsContainer.innerHTML = 'Статистика: правильно выбрано ' + correctCount + ' из ' + shuffledQuestions.length + ' вопросов.';

    for (var i = 0; i < questionElements.length; i++) {
        (function(idx) {
            var qElem = questionElements[idx];
            qElem.addEventListener('click', function() {
                for (var n = 0; n < questionElements.length; n++) {
                    questionElements[n].className = 'quiz-question';
                }
                qElem.className = 'quiz-question quiz-question--selected';
                showReview(idx);
            });
        })(i);
    }
}

function showReview(idx) {
    reviewArea.innerHTML = '';
    var qData = shuffledQuestions[idx];

    var offset = questionElements[idx].offsetLeft - questionsRow.offsetLeft;
    reviewArea.style.marginLeft = (offset > 0 ? offset : 0) + 'px';

    var card = document.createElement('div');
    card.className = 'quiz-review-card';

    var title = document.createElement('div');
    title.className = 'quiz-review-title';
    title.innerHTML = 'Правильный ответ (Вопрос ' + (idx + 1) + '):';
    card.appendChild(title);

    var correctAnswers = [];
    for (var i = 0; i < qData.answers.length; i++) {
        if (qData.answers[i].isCorrect) {
            correctAnswers.push(qData.answers[i]);
        }
    }

    for (var j = 0; j < correctAnswers.length; j++) {
        var row = document.createElement('div');
        row.className = 'quiz-review-item';
        row.innerHTML = '<strong>' + (correctAnswers.length > 1 ? (j + 1) + ') ' : '') + correctAnswers[j].text + '</strong>' + (correctAnswers[j].explanation ? '<br>' + correctAnswers[j].explanation : '');
        card.appendChild(row);
    }

    reviewArea.appendChild(card);
}

renderCurrentQuestion();
