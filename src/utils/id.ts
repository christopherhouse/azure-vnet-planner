/**
 * Generate a unique ID for entities
 */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Generate a timestamp in ISO format
 */
export function getTimestamp(): string {
  return new Date().toISOString();
}
