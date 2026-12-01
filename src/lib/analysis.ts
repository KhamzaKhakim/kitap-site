import { callApi } from './api'

/** One «Шығарманы талдау» submission, matching the fields in Code.gs. */
export type AnalysisSubmission = {
  name: string
  className: string
  book: string
  theme: string
  idea: string
  characters: string
  characterization: string
  events: string
  conclusion: string
}

/** Sends the answers to the teacher's Google Form through the Apps Script backend. */
export async function submitAnalysis(answers: AnalysisSubmission) {
  await callApi({ body: { type: 'analysis', ...answers } })
}
