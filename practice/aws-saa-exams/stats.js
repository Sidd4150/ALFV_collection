const historyKey = 'aws-saa-practice-history-v1'
const byId = (id) => document.getElementById(id)

function readHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]')
    return Array.isArray(history) ? history : []
  } catch { return [] }
}

function render() {
  const history = readHistory()
  byId('attempt-count').textContent = String(history.length)
  byId('average-score').textContent = history.length
    ? `${Math.round(history.reduce((sum, attempt) => sum + Number(attempt.percentage || 0), 0) / history.length)}%`
    : '—'
  byId('best-score').textContent = history.length
    ? `${Math.max(...history.map((attempt) => Number(attempt.percentage || 0)))}%`
    : '—'
  const list = byId('history-list')
  list.replaceChildren()
  byId('empty-history').classList.toggle('hidden', history.length > 0)

  history.forEach((attempt, index) => {
    const details = document.createElement('details')
    details.className = 'history-attempt'
    const summary = document.createElement('summary')
    const main = document.createElement('span')
    main.className = 'attempt-main'
    const title = document.createElement('strong')
    title.textContent = `${attempt.total}-question exam`
    const date = document.createElement('span')
    date.className = 'attempt-date'
    const completed = new Date(attempt.completedAt)
    date.textContent = Number.isNaN(completed.getTime()) ? `Attempt ${history.length - index}` : completed.toLocaleString()
    main.append(title, date)
    const score = document.createElement('span')
    score.className = 'attempt-score'
    score.textContent = `${attempt.correct}/${attempt.total} · ${attempt.percentage}%`
    summary.append(main, score)
    details.append(summary)

    const missed = Array.isArray(attempt.missed) ? attempt.missed : []
    if (!missed.length) {
      const allCorrect = document.createElement('p')
      allCorrect.className = 'all-correct'
      allCorrect.textContent = 'No missed questions in this exam. Great work!'
      details.append(allCorrect)
    } else {
      const heading = document.createElement('p')
      heading.className = 'missed-heading'
      heading.textContent = `MISSED QUESTIONS (${missed.length})`
      details.append(heading)
      missed.forEach((item, questionIndex) => {
        const card = document.createElement('article')
        card.className = 'review-card saved-miss'
        const question = document.createElement('h3')
        question.textContent = `${questionIndex + 1}. ${item.prompt}`
        const picked = document.createElement('p')
        picked.className = 'review-line'
        picked.textContent = `Your answer: ${displayAnswers(item, item.picked)}`
        const correct = document.createElement('p')
        correct.className = 'review-line'
        correct.textContent = `Correct answer: ${displayAnswers(item, item.answer)}`
        const explanation = document.createElement('p')
        explanation.className = 'review-explanation'
        explanation.textContent = item.explanation || ''
        card.append(question, picked, correct, explanation)
        details.append(card)
      })
    }
    list.append(details)
  })
}

function displayAnswers(question, letters = []) {
  return letters.map((letter) => {
    const option = (question.options || []).find((choice) => choice.id === letter)
    return `${letter}${option ? `. ${option.text}` : ''}`
  }).join('; ') || 'No answer selected'
}

byId('clear-history').addEventListener('click', () => {
  if (!readHistory().length) return
  if (window.confirm('Delete all saved practice scores and missed questions from this browser?')) {
    localStorage.removeItem(historyKey)
    render()
  }
})

render()
