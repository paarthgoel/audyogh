export const ROUTES = {
  HOME: "/",
  LISTING: "/listing",
  SERVICES: "/services",
  PROPERTY: "/property",
  COMPARE: "/compare",
  BLOG:"/blog",
  CONTACT: "/contact",
  ABOUT: "/about",
  TNC: "/terms-and-conditions",
};

export const FilterEnum: { [key: number]: string } = {
  1: "industrial unit",
  2: "core infrastructure",
  3: "social infrastructure",
  4: "park ownerships",
};

export const FilterNumericEnums: { [key: number]: string } = {
  1: "distance from airport",
  2: "distance from highway",
  3: "distance from port",
  4: "distance from railway",
};

export const DistanceFilters : { [key: number]: string } = {
  1 : "nearestHighwayDistance",
  2 : "nearestAirportDistance",
  3 : "nearestPortDistance",
  4 : "nearestRailwayDistance",
  5 : "nearestCityDistance",
  6 : "nearestSeaPortDistance",
}

export const ServicesEnums: { [key: number]: string } = {
  1: "engineering services",
  2: "licenses and permits",
  3: "market research",
};

export const StateEnums: { [key: number]: string } = {
  1: "Rajasthan",
  2: "Gujarat",
  3: "Maharashtra",
  4: "Punjab",
  5: "Haryana",
  6: "Uttar Pradesh",
  7: "Madhya Pradesh",
};

export const CityEnums: { [key: number]: string } = {
  1: "Jaipur",
  2: "Jodhpur",
  3: "Udaipur",
  4: "Ajmer",
  5: "Kota",
  6: "Bikaner",
  7: "Alwar",
  8: "Banglore",
  9: "Mumbai",
};

export const CountryEnums: { [key: number]: string } = {
  1: "india",
  2: "usa",
  3: "africa",
};

export const USER_ROLE: { [key: string]: string } = {
  USER: "user",
  ADMIN: "admin",
  Agent: "agent",
};

export const pageTypeEnums: { [key:number]: string } = {
  1: "contact",
  2: "industrial-park-query",
  3: "resale-property-query",
  4:"service-query",
  5:"other"
};


