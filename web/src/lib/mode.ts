/** Demo mode shows the "fictional data" banner, demo logins and demo listings. Turn off with AUDYOGH_DEMO=off. */
export const isDemoMode = () => process.env.AUDYOGH_DEMO !== "off";
