export const FiltersSampleData: {
  [key: string]: {
    type: string;
    options: string[] | number[];
  };
} = {};

export const nameToLabel: { [key: string]: string } = {
  location: "Filter by location",
  industrialUnit: "Type of industrial units",
  plotSize: "Filter by plot size",
  distanceFromAirport: "Distance from airport",
  distanceFromHighway: "Distance from highway",
  distanceFromPort: "Distance from port",
  distanceFromRailway: "Distance from railway",
  coreInfrastructure: "Core infrastructure",
  socialInfrastructure: "Social infrastructure",
  amenities: "Available amenities",
  parkOwnerships: "Park ownerships",
};

export const resaleFilters: { [key: string]: any } = {
  propertyFacing: {
    type: "string",
    options: ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"]
  },
  propertyType: {
    type: "string",
    options: ["Residential", "Commercial", "Industrial", "Agricultural"]
  },
  propertyOwnership: {
    type: "string",
    options: ["Freehold", "Leasehold", "Power of Attorney"]
  },

};