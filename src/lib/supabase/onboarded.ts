/**
 * Cookie that holds the user id once onboarding is finished. It saves a database
 * lookup on every request. The proxy falls back to the database when it is missing
 * (new device), so it is a speed-up and not a security measure.
 */
export const ONBOARDED_COOKIE = "rd_onboarded";
