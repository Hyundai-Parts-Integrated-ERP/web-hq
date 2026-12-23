import type { ServiceName } from './types'

// 서버가 서비스 이름을 대소문자 섞어 보냄 (inventory, procurement, SALES) => 소문자로 맞춰 비교
export const isUnavailable = (services: ServiceName[], name: 'inventory' | 'procurement') =>
  services.some((service) => service.toLowerCase() === name)
