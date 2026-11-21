import { z } from 'zod'
import hardData from '@/data/hard-answers.json'
import data from '@/data/questions.json'
import residentHistory from '@/data/resident-history.json'
import residentInstitutions from '@/data/resident-institutions.json'
import residentPrinciples from '@/data/resident-principles.json'
import residentRights from '@/data/resident-rights.json'
import residentSociety from '@/data/resident-society.json'

export const ANSWERS_PER_QUESTION = 4

const AnswerSetSchema = z
  .array(z.string().trim().min(1))
  .length(ANSWERS_PER_QUESTION)
  .refine((answers) => new Set(answers).size === answers.length, {
    message: 'answers must be unique within a question',
  })

const BaseQuestionSchema = z.object({
  id: z.number().int(),
  question: z.string().trim().min(1),
  answers: AnswerSetSchema,
  /** 0-based index into `answers` of the single correct answer. */
  correctAnswer: z
    .number()
    .int()
    .min(0)
    .max(ANSWERS_PER_QUESTION - 1),
})

const QuestionsFileSchema = z.object({
  questions: z
    .array(BaseQuestionSchema)
    .min(1)
    .refine((list) => new Set(list.map((q) => q.id)).size === list.length, {
      message: 'question ids must be unique',
    }),
})

const HardAnswersFileSchema = z.object({
  questions: z
    .array(z.object({ id: z.number().int(), answers: AnswerSetSchema }))
    .min(1)
    .refine((list) => new Set(list.map((q) => q.id)).size === list.length, {
      message: 'hard-answer question ids must be unique',
    }),
})

export type Difficulty = 'easy' | 'hard'
export type Question = Omit<z.infer<typeof BaseQuestionSchema>, 'answers'> & {
  answers: Record<Difficulty, string[]>
}
export type QuestionnaireId = 'resident' | 'pluriannual'
export type Questionnaire = {
  id: QuestionnaireId
  label: string
  description: string
  hasHardAnswers: boolean
  questions: Question[]
}

// Parsed at module load: malformed or misaligned data fails `next build`
// instead of shipping a quiz with the wrong answer key.
const baseQuestions = QuestionsFileSchema.parse(data).questions
const hardAnswerSets = HardAnswersFileSchema.parse(hardData).questions

if (baseQuestions.length !== hardAnswerSets.length) {
  throw new Error('easy and hard question sets must have the same length')
}

export const questions: Question[] = baseQuestions.map((question, index) => {
  const hard = hardAnswerSets[index]

  if (hard.id !== question.id) {
    throw new Error(`hard answers are misaligned at question ${question.id}`)
  }

  if (hard.answers[question.correctAnswer] !== question.answers[question.correctAnswer]) {
    throw new Error(`hard answers changed the correct answer for question ${question.id}`)
  }

  return {
    id: question.id,
    question: question.question,
    correctAnswer: question.correctAnswer,
    answers: {
      easy: question.answers,
      hard: hard.answers,
    },
  }
})

const residentData = [
  residentPrinciples,
  residentInstitutions,
  residentRights,
  residentHistory,
  residentSociety,
]

const residentBaseQuestions = QuestionsFileSchema.parse({
  questions: residentData.flatMap((section) => section.questions),
}).questions

export const residentQuestions: Question[] = residentBaseQuestions.map((question) => ({
  id: question.id,
  question: question.question,
  correctAnswer: question.correctAnswer,
  answers: {
    easy: question.answers,
    hard: question.answers,
  },
}))

export const questionnaires: Questionnaire[] = [
  {
    id: 'resident',
    label: 'Carte de résident',
    description: 'Les 209 questions de connaissance du questionnaire Carte de résident.',
    hasHardAnswers: false,
    questions: residentQuestions,
  },
  {
    id: 'pluriannual',
    label: 'Carte de séjour pluriannuelle',
    description: 'Les 191 questions du questionnaire Carte de séjour pluriannuelle.',
    hasHardAnswers: true,
    questions,
  },
]
