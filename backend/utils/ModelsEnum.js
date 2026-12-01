const FilterEnum = {
  1: "industrial unit",
  2: "core infrastructure",
  3: "social infrastructure",
  4: "park ownerships",
};

const FilterNumericEnums = {
  1: "distance from airport",
  2: "distance from highway",
  3: "distance from port",
  4: "distance from railway",
};

const DistanceFilters  = {
  1 : "nearestHighwayDistance",
  2 : "nearestAirportDistance",
  3 : "nearestPortDistance",
  4 : "nearestRailwayDistance",
  5 : "nearestCityDistance",
  6 : "nearestSeaPortDistance",
}

const FilterEnumToNumeric = {
  "distance from airport": 1,
  "distance from highway": 2,
  "distance from port": 3,
  "distance from railway": 4,
};

module.exports = { FilterEnum, FilterNumericEnums, FilterEnumToNumeric, DistanceFilters };
