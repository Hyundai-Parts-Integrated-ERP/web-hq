import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { inventoryHandlers } from './inventoryHandlers'
import { itemHandlers } from './itemHandlers'
import { procurementHandlers } from './procurementHandlers'
import { notificationHandlers } from './notificationHandlers'
import { salesHandlers } from './salesHandlers'

export const worker = setupWorker(
  ...handlers,
  ...itemHandlers,
  ...inventoryHandlers,
  ...procurementHandlers,
  ...salesHandlers,
  ...notificationHandlers,
)
