
const ONE_DAY = 24 * 60 * 60 * 1000;

const isProduction = process.env.NODE_ENV === "production";

const cookieSettings = {
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/"
};

export const authCookieOptions = {
    ...cookieSettings,
    httpOnly: true,
    maxAge: ONE_DAY
};

export const csrfCookieOptions = {
    ...cookieSettings,
    httpOnly: false,
    maxAge: ONE_DAY
};

// Cookie clearing options must match the original cookie settings.

export const clearAuthCookieOptions = {
    ...cookieSettings,
    httpOnly: true
};

export const clearCsrfCookieOptions = {
    ...cookieSettings,
    httpOnly: false
};
