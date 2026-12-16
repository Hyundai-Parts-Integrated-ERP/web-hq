import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { itemHandlers } from './itemHandlers'

export const worker = setupWorker(...handlers, ...itemHandlers)
