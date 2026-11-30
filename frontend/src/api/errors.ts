import { z } from 'zod'

export const problemDetailSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
})

export type ProblemDetail = z.infer<typeof problemDetailSchema>

export class ApiError extends Error {
  status: number | null
  problem: ProblemDetail | null

  constructor(status: number | null, problem: ProblemDetail | null = null) {
    super(
      problem?.detail ?? problem?.title ?? (status === null ? 'Network error' : `HTTP ${status}`),
    )
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}
