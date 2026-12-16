/**
 * Demo mode adds fictional listings, brokers, leads and interest, plus the banner and demo logins.
 * Off unless AUDYOGH_DEMO=on, so a missing setting can never put fake data in front of real users.
 * The end-to-end script turns it on locally.
 */
export const isDemoMode = () => process.env.AUDYOGH_DEMO === "on";
