export const API_BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'https://indlay-backend.creitlab.com') + '/api'
export const getApiURL = (endpoint) => API_BASE_URL + endpoint

//AUTH API
export const ADD_SERVICE_CATEGORY_API = getApiURL('/service-category/add');


