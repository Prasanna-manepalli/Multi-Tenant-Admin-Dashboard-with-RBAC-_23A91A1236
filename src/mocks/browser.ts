import { setupWorker } from '../../node_modules/msw/lib/browser/index.mjs'
import { handlers } from '../api/msw/handlers'

export const worker = setupWorker(...handlers)
