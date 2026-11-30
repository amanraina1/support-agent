export const RATE_LIMITS = {
  signup: { windowSeconds: 60, max: 10 },
  signIn: { windowSeconds: 60, max: 10 },
  profileUpdate: { windowSeconds: 60 * 60, max: 1 },
};