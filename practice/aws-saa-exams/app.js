import { questions } from './questions.js'

const byId = (id) => document.getElementById(id)
const homeScreen = byId('home-screen')
const quizScreen = byId('quiz-screen')
const resultsScreen = byId('results-screen')
const answerForm = byId('answer-form')
const optionsList = byId('options-list')
const feedback = byId('feedback')
const submitButton = byId('submit-button')
const nextButton = byId('next-button')
const progressTrack = document.querySelector('.progress-track')
const officialGuide = 'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03.html'

let exam = []
let currentIndex = 0
let correctCount = 0
let lastLength = 10
let answers = []
let attemptSaved = false
const historyKey = 'aws-saa-practice-history-v1'

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]))

function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function showScreen(which) {
  homeScreen.classList.toggle('hidden', which !== 'home')
  quizScreen.classList.toggle('hidden', which !== 'quiz')
  resultsScreen.classList.toggle('hidden', which !== 'results')
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function startExam(count) {
  lastLength = count
  exam = shuffle(questions).slice(0, count)
  currentIndex = 0
  correctCount = 0
  answers = []
  attemptSaved = false
  byId('session-label').textContent = `${count}-QUESTION PRACTICE EXAM`
  showScreen('quiz')
  renderQuestion()
}

function renderQuestion() {
  const question = exam[currentIndex]
  const questionNumber = currentIndex + 1
  const multi = question.answer.length > 1
  byId('progress-label').textContent = `Question ${questionNumber} of ${exam.length}`
  byId('score-live').textContent = `${correctCount} correct`
  const percent = Math.round((currentIndex / exam.length) * 100)
  byId('progress-fill').style.width = `${percent}%`
  progressTrack.setAttribute('aria-valuenow', String(percent))
  byId('question-number').textContent = `QUESTION ${String(questionNumber).padStart(2, '0')}`
  byId('question-kind').textContent = multi ? `CHOOSE ${question.answer.length}` : 'SINGLE ANSWER'
  byId('question-title').textContent = question.prompt
  byId('selection-hint').textContent = multi
    ? `Select ${question.answer.length} answers.`
    : 'Select one answer.'

  optionsList.replaceChildren(optionsList.querySelector('legend'))
  shuffle(question.options).forEach((option) => {
    const label = document.createElement('label')
    label.className = 'option'
    label.dataset.option = option.id

    const input = document.createElement('input')
    input.type = multi ? 'checkbox' : 'radio'
    input.name = 'answer'
    input.value = option.id
    input.setAttribute('aria-label', `Option ${option.id}`)
    if (multi) {
      input.addEventListener('change', () => {
        const selected = [...optionsList.querySelectorAll('input:checked')]
        if (selected.length > question.answer.length) input.checked = false
      })
    }

    const key = document.createElement('span')
    key.className = 'option-key'
    key.textContent = option.id
    const text = document.createElement('span')
    text.className = 'option-text'
    text.textContent = option.text
    label.append(input, key, text)
    optionsList.append(label)
  })

  feedback.className = 'feedback hidden'
  feedback.replaceChildren()
  submitButton.classList.remove('hidden')
  submitButton.disabled = false
  nextButton.classList.add('hidden')
  byId('question-title').focus({ preventScroll: true })
}

function makeAnswerReview(question) {
  return question.answer.map((letter) => {
    const option = question.options.find((choice) => choice.id === letter)
    return `${letter}. ${option?.text ?? ''}`
  }).join('\n')
}

function submitAnswer(event) {
  event.preventDefault()
  const question = exam[currentIndex]
  const picked = [...optionsList.querySelectorAll('input:checked')].map((input) => input.value).sort()
  if (!picked.length) return
  const correctAnswers = [...question.answer].sort()
  const isCorrect = picked.length === correctAnswers.length && picked.every((letter, index) => letter === correctAnswers[index])
  if (isCorrect) correctCount++
  answers.push({ question, picked, isCorrect })

  optionsList.querySelectorAll('.option').forEach((label) => {
    const letter = label.dataset.option
    if (question.answer.includes(letter)) label.classList.add('is-correct')
    else if (picked.includes(letter)) label.classList.add('is-wrong')
    label.querySelector('input').disabled = true
  })

  feedback.replaceChildren()
  feedback.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`
  const heading = document.createElement('h2')
  heading.className = 'feedback-heading'
  heading.textContent = isCorrect ? 'Correct — nice work.' : 'Not quite. Here is the answer.'
  const key = document.createElement('p')
  key.className = 'answer-key'
  key.textContent = `Correct answer${question.answer.length > 1 ? 's' : ''}: ${makeAnswerReview(question)}`
  const explanationTitle = document.createElement('h3')
  explanationTitle.className = 'explanation-heading'
  explanationTitle.textContent = 'Explanation from your notes'
  const explanation = document.createElement('p')
  explanation.className = 'explanation'
  explanation.textContent = question.explanation
  feedback.append(heading, key, explanationTitle, explanation)

  submitButton.classList.add('hidden')
  nextButton.classList.remove('hidden')
  nextButton.textContent = currentIndex === exam.length - 1 ? 'See results →' : 'Next question →'
  byId('score-live').textContent = `${correctCount} correct`
  feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  nextButton.focus({ preventScroll: true })
}

function showResults() {
  const pct = Math.round((correctCount / exam.length) * 100)
  byId('final-score').textContent = String(correctCount)
  byId('final-total').textContent = `/ ${exam.length}`
  byId('result-percent').textContent = `${pct}% correct`
  byId('result-progress-fill').style.width = `${pct}%`
  byId('result-message').textContent = pct >= 80
    ? 'Strong session. Review any misses to lock in the reasoning.'
    : pct >= 60
      ? 'Good progress. Read through the explanations on the questions you missed.'
      : 'A useful learning round. Review the answers, then try another shuffled set.'
  const missed = answers.filter((answer) => !answer.isCorrect)
  if (!attemptSaved) {
    const history = readHistory()
    history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      completedAt: new Date().toISOString(),
      total: exam.length,
      correct: correctCount,
      percentage: pct,
      missed: missed.map(({ question, picked }) => ({
        prompt: question.prompt,
        options: question.options,
        answer: question.answer,
        picked,
        explanation: question.explanation,
      })),
    })
    try { localStorage.setItem(historyKey, JSON.stringify(history)) } catch (error) {
      console.warn('Could not save practice history in this browser.', error)
    }
    attemptSaved = true
  }
  byId('missed-count').textContent = String(missed.length)
  const reviewButton = byId('review-button')
  reviewButton.disabled = missed.length === 0
  reviewButton.setAttribute('aria-expanded', 'false')
  byId('review-list').classList.add('hidden')
  byId('review-list').replaceChildren()
  showScreen('results')
  byId('results-title').focus({ preventScroll: true })
}

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch { return [] }
}

function renderMissed() {
  const list = byId('review-list')
  list.replaceChildren()
  answers.filter((answer) => !answer.isCorrect).forEach(({ question, picked }, index) => {
    const card = document.createElement('article')
    card.className = 'review-card'
    const title = document.createElement('h2')
    title.textContent = `${index + 1}. ${question.prompt}`
    const yourAnswer = document.createElement('p')
    yourAnswer.className = 'review-line'
    yourAnswer.textContent = `Your answer: ${picked.join(', ')}`
    const rightAnswer = document.createElement('p')
    rightAnswer.className = 'review-line'
    rightAnswer.textContent = `Correct answer: ${makeAnswerReview(question)}`
    const explanation = document.createElement('p')
    explanation.className = 'review-explanation'
    explanation.textContent = question.explanation
    card.append(title, yourAnswer, rightAnswer, explanation)
    list.append(card)
  })
  byId('review-button').setAttribute('aria-expanded', 'true')
  list.classList.remove('hidden')
  list.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

byId('bank-count').textContent = `${questions.length} questions · answers and notes included`
document.querySelectorAll('[data-count]').forEach((button) => {
  button.addEventListener('click', () => startExam(Number(button.dataset.count)))
})
answerForm.addEventListener('submit', submitAnswer)
nextButton.addEventListener('click', () => {
  if (currentIndex === exam.length - 1) showResults()
  else { currentIndex++; renderQuestion() }
})
byId('quit-button').addEventListener('click', () => showScreen('home'))
byId('retake-button').addEventListener('click', () => startExam(lastLength))
byId('review-button').addEventListener('click', renderMissed)
