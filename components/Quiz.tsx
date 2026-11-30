'use client'

import { useState } from 'react'
import type { Difficulty, Question, Questionnaire } from '@/lib/questions'
import s from './Quiz.module.css'

const LETTERS = ['A', 'B', 'C', 'D']
const QUESTIONS_PER_QUIZ = 40

type QuizMode = 'forty' | 'all'

const QUIZ_MODES: Array<{ id: QuizMode; label: string }> = [
  { id: 'forty', label: '40 questions' },
  { id: 'all', label: 'Toutes les questions' },
]

const DIFFICULTIES: Array<{
  id: Difficulty
  label: string
  description: string
}> = [
  {
    id: 'easy',
    label: 'Facile',
    description: 'Les réponses actuelles, avec des choix bien distincts.',
  },
  {
    id: 'hard',
    label: 'Difficile',
    description: 'Les mêmes questions, avec des réponses proches et moins évidentes.',
  },
]

// Partial Fisher–Yates: uniform random sample of `count` questions without repeats.
function pickRandom(pool: Question[], count: number): Question[] {
  const copy = pool.slice()
  const n = Math.min(count, copy.length)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, n)
}

type Props = { questionnaires: Questionnaire[] }

export function Quiz({ questionnaires }: Props) {
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)
  const [mode, setMode] = useState<QuizMode | null>(null)
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  function start(
    nextQuestionnaire: Questionnaire,
    nextMode: QuizMode,
    nextDifficulty: Difficulty,
  ) {
    const questionCount =
      nextMode === 'all' ? nextQuestionnaire.questions.length : QUESTIONS_PER_QUIZ
    setQuestions(pickRandom(nextQuestionnaire.questions, questionCount))
    setQuestionnaire(nextQuestionnaire)
    setMode(nextMode)
    setDifficulty(nextDifficulty)
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  function chooseQuestionnaire(nextQuestionnaire: Questionnaire) {
    setQuestionnaire(nextQuestionnaire)
  }

  function chooseMode(nextMode: QuizMode) {
    if (questionnaire === null) return
    setMode(nextMode)
    if (!questionnaire.hasHardAnswers) start(questionnaire, nextMode, 'easy')
  }

  function changeDifficulty() {
    setDifficulty(null)
    setQuestions([])
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  function changeMode() {
    setMode(null)
    changeDifficulty()
  }

  function changeQuestionnaire() {
    setQuestionnaire(null)
    changeMode()
  }

  if (questionnaire === null) {
    return (
      <section className={s.card}>
        <p className={s.eyebrow}>Quiz d’entraînement</p>
        <h2 className={s.introTitle}>Choisissez votre questionnaire</h2>
        <p className={s.intro}>
          Vous pourrez ensuite répondre à 40 questions au hasard ou parcourir toutes les questions.
        </p>
        <div className={s.difficultyGrid}>
          {questionnaires.map((option) => (
            <button
              key={option.id}
              type="button"
              className={s.difficulty}
              onClick={() => chooseQuestionnaire(option)}
            >
              <span className={s.difficultyLabel}>{option.label}</span>
              <span className={s.difficultyDescription}>{option.description}</span>
              <span className={s.difficultyAction}>Choisir le mode</span>
            </button>
          ))}
        </div>
      </section>
    )
  }

  if (mode === null) {
    return (
      <section className={s.card}>
        <p className={s.eyebrow}>{questionnaire.label}</p>
        <h2 className={s.introTitle}>Choisissez votre mode</h2>
        <p className={s.intro}>Les questions sont tirées au hasard, sans répétition.</p>
        <div className={s.difficultyGrid}>
          {QUIZ_MODES.map((option) => (
            <button
              key={option.id}
              type="button"
              className={s.difficulty}
              onClick={() => chooseMode(option.id)}
            >
              <span className={s.difficultyLabel}>{option.label}</span>
              <span className={s.difficultyDescription}>
                {option.id === 'all'
                  ? `Parcourir les ${questionnaire.questions.length} questions de ce questionnaire.`
                  : 'Une série de 40 questions renouvelée à chaque essai.'}
              </span>
              <span className={s.difficultyAction}>
                {questionnaire.hasHardAnswers ? 'Choisir le niveau' : 'Commencer'}
              </span>
            </button>
          ))}
        </div>
      </section>
    )
  }

  if (difficulty === null) {
    return (
      <section className={s.card}>
        <p className={s.eyebrow}>
          {questionnaire.label} · {mode === 'all' ? 'Toutes les questions' : '40 questions'}
        </p>
        <h2 className={s.introTitle}>Choisissez votre difficulté</h2>
        <p className={s.intro}>
          Les questions sont identiques dans les deux niveaux. Seules les propositions de réponse changent.
        </p>
        <div className={s.difficultyGrid}>
          {DIFFICULTIES.map((option) => (
            <button
              key={option.id}
              type="button"
              className={s.difficulty}
              onClick={() => start(questionnaire, mode, option.id)}
            >
              <span className={s.difficultyLabel}>{option.label}</span>
              <span className={s.difficultyDescription}>{option.description}</span>
              <span className={s.difficultyAction}>Commencer</span>
            </button>
          ))}
        </div>
      </section>
    )
  }

  const total = questions.length
  const difficultyLabel = difficulty === 'easy' ? 'Facile' : 'Difficile'
  const modeLabel = mode === 'all' ? 'Toutes les questions' : '40 questions'
  const resultLabel = `${questionnaire.label} · ${modeLabel}${
    questionnaire.hasHardAnswers ? ` · Niveau ${difficultyLabel}` : ''
  }`

  if (finished) {
    const percent = Math.round((score / total) * 100)
    return (
      <section className={s.card} aria-live="polite">
        <p className={s.eyebrow}>Résultat · {resultLabel}</p>
        <p className={s.score}>
          {score}
          <span className={s.scoreTotal}> / {total}</span>
        </p>
        <p className={s.percent}>{percent} % de bonnes réponses</p>
        <div className={s.actions}>
          <button
            type="button"
            className={s.primary}
            onClick={() => start(questionnaire, mode, difficulty)}
          >
            Recommencer
          </button>
          {questionnaire.hasHardAnswers && (
            <button type="button" className={s.secondary} onClick={changeDifficulty}>
              Changer de difficulté
            </button>
          )}
          <button type="button" className={s.secondary} onClick={changeMode}>
            Changer de mode
          </button>
          <button type="button" className={s.secondary} onClick={changeQuestionnaire}>
            Changer de questionnaire
          </button>
        </div>
      </section>
    )
  }

  const current = questions[index]
  const answers = current.answers[difficulty]
  const answered = selected !== null
  const isLast = index === total - 1

  function choose(answerIndex: number) {
    if (answered) return
    setSelected(answerIndex)
    if (answerIndex === current.correctAnswer) setScore((n) => n + 1)
  }

  function next() {
    if (isLast) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
  }

  return (
    <section className={s.card}>
      <div className={s.progressHeader}>
        <span>
          Question {index + 1} / {total}
        </span>
        <span>
          {questionnaire.label}
          {questionnaire.hasHardAnswers ? ` · ${difficultyLabel}` : ''} · Score : {score}
        </span>
      </div>
      <div
        className={s.progressTrack}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + (answered ? 1 : 0)}
      >
        <div
          className={s.progressBar}
          style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <h2 className={s.question}>{current.question}</h2>

      <ul className={s.answers}>
        {answers.map((answer, i) => {
          const isCorrect = i === current.correctAnswer
          const state = !answered ? '' : isCorrect ? s.correct : i === selected ? s.wrong : s.dimmed
          return (
            <li key={i}>
              <button
                type="button"
                className={`${s.answer} ${state}`}
                onClick={() => choose(i)}
                disabled={answered}
                aria-pressed={i === selected}
              >
                <span className={s.letter}>{LETTERS[i]}</span>
                <span>{answer}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {answered && (
        <div className={s.feedbackRow}>
          <p
            className={`${s.feedback} ${selected === current.correctAnswer ? s.feedbackOk : s.feedbackKo}`}
            aria-live="polite"
          >
            {selected === current.correctAnswer
              ? 'Bonne réponse !'
              : `Mauvaise réponse. La bonne réponse était : ${answers[current.correctAnswer]}`}
          </p>
          <button type="button" className={s.primary} onClick={next} autoFocus>
            {isLast ? 'Voir mon score' : 'Question suivante'}
          </button>
        </div>
      )}
    </section>
  )
}
