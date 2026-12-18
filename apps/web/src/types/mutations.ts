export interface MutationErrorOptions<TVars = unknown> {
  onError?: (error: Error, vars: TVars) => void
}
