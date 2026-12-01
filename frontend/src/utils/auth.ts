import Cookies from "js-cookie";

/**
 * Retrieves the authentication token from cookies.
 * @returns {string | undefined} The token if it exists, or undefined if it doesn't.
 */
export const getToken = (): string | undefined => {
  return Cookies.get("token");
};

/**
 * Checks if the user is authenticated by verifying the presence of the token.
 * @returns {boolean} True if the token exists, false otherwise.
 */
export const isAuthenticated = (): boolean => {
  return !!getToken();
};
