export const RATE_LIMITS = {
  createOrder: { windowSeconds: 24 * 60 * 60, max: 5 },
  signup: { windowSeconds: 60, max: 10 },
  signIn: { windowSeconds: 60, max: 10 },
  profileUpdate: { windowSeconds: 60 * 60, max: 1 },
  userQuery: { windowSeconds: 60, max: 10 },
};