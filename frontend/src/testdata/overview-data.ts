import {
  FaTools,
  FaBuilding,
  FaUserShield,
  FaUserTie,
  FaListAlt,
} from "react-icons/fa";

export const cardData = [
  { label: "Services Count", value: 10, icon: FaTools, key: "serviceCount" },
  { label: "Industrial Parks Count", value: 25, icon: FaBuilding, key: "propertyCount" },
  { label: "Resale property Count", value: 25, icon: FaBuilding, key: "resellPropertyCount" },
  { label: "Agent Count", value: 16, icon: FaUserShield, key: "agentCount" },
];

export const pieChartData = {
  labels: cardData.map((item) => item.label),
  datasets: [
    {
      label: "Counts",
      data: cardData.map((item) => item.value),
      backgroundColor: ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"],
      hoverBackgroundColor: [
        "#4338CA",
        "#059669",
        "#D97706",
        "#DC2626",
        "#7C3AED",
      ],
    },
  ],
};

export const propertyChartData = {
  labels: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "July",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  datasets: [
    {
      label: "Property Count Over Time",
      data: [10, 15, 20, 25, 30, 25, 20, 15, 45, 50, 55, 42],
      borderColor: "#022d42",
      backgroundColor: "rgba(79, 70, 229, 0.2)",
      pointBackgroundColor: "#4F46E5",
      tension: 0.4,
      fill: false,
    },
  ],
};

export const amenitiesChartData = {
  labels: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "July",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  datasets: [
    {
      label: "Amenities Growth",
      data: [12, 19, 3, 5, 2, 3, 5, 7, 11, 9, 13, 22],
      borderColor: "#022d42",
      backgroundColor: "rgba(79, 70, 229, 0.2)",
      pointBackgroundColor: "#4F46E5",
      tension: 0.1,
      fill: false,
    },
  ],
};

export const servicesChartData = {
  labels: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "July",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  datasets: [
    {
      label: "Amenities Growth",
      data: [12, 5, 3, 5, 2, 3, 5, 7, 11, 18, 17, 22],
      borderColor: "#022d42",
      backgroundColor: "rgba(79, 70, 229, 0.2)",
      pointBackgroundColor: "#4F46E5",
      tension: 0.1,
      fill: false,
    },
  ],
};

export const queriesData = [
  {
    name: "John Doe",
    email: "john@example.com",
    property: "Apartment 101",
    date: "2024-12-01",
    contact: "+1234567890",
    status: "Pending",
    queryType: "Maintenance",
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    property: "House 202",
    date: "2024-12-02",
    contact: "+0987654321",
    status: "Resolved",
    queryType: "Billing",
  },
  {
    name: "Robert Johnson",
    email: "robert.johnson@example.com",
    property: "Condo 303",
    date: "2024-12-05",
    contact: "+1122334455",
    status: "Pending",
    queryType: "Cleaning",
  },
  {
    name: "Emily Davis",
    email: "emily.davis@example.com",
    property: "Villa 404",
    date: "2024-12-03",
    contact: "+9988776655",
    status: "Resolved",
    queryType: "Security",
  },
  {
    name: "Michael Brown",
    email: "michael.brown@example.com",
    property: "Penthouse 505",
    date: "2024-12-04",
    contact: "+1231231234",
    status: "Resolved",
    queryType: "Billing",
  },
  {
    name: "Sarah Wilson",
    email: "sarah.wilson@example.com",
    property: "Mansion 606",
    date: "2024-12-06",
    contact: "+4455667788",
    status: "Pending",
    queryType: "Maintenance",
  },
  {
    name: "David Lee",
    email: "david.lee@example.com",
    property: "Apartment 707",
    date: "2024-12-07",
    contact: "+6677889900",
    status: "Pending",
    queryType: "Cleaning",
  },
  {
    name: "Olivia Harris",
    email: "olivia.harris@example.com",
    property: "Studio 808",
    date: "2024-12-08",
    contact: "+3344556677",
    status: "Resolved",
    queryType: "Security",
  },
];

export const countryData = {
  USA: 120,
  Maharasta: 75,
  Jaisalmer: 50,
  Africa: 40,
  India: 35,
  // Add more countries as needed
};
export const mostViewedProperties = [
  { name: "Apartment 101", country: "USA", views: 200, date: "2024-11-01" },
  { name: "House 202", country: "Canada", views: 180, date: "2024-11-05" },
  { name: "Villa 303", country: "India", views: 150, date: "2024-10-12" },
  { name: "Penthouse 404", country: "UK", views: 220, date: "2024-11-10" },
  { name: "Loft 505", country: "Australia", views: 170, date: "2024-12-01" },
  { name: "Studio 606", country: "Germany", views: 130, date: "2024-09-25" },
  { name: "Condo 707", country: "France", views: 110, date: "2024-11-15" },
  { name: "Mansion 808", country: "USA", views: 250, date: "2024-10-20" },
  { name: "Bungalow 909", country: "Italy", views: 90, date: "2024-12-03" },
  { name: "House 1010", country: "Spain", views: 60, date: "2024-12-10" },
];

export const featureData = [
  { feature: "Wi-Fi", count: 3 },
  { feature: "Swimming Pool", count: 2 },
  { feature: "Security", count: 4 },
  { feature: "Conference Room", count: 1 },
  { feature: "Private Lake", count: 1 },
  { feature: "Gym", count: 1 },
  { feature: "Storage", count: 1 },
  { feature: "Sauna", count: 1 },
  // Add more features as necessary
];

export const salesData = [
  { name: "Downtown Office Complex", sales: 20, price: 3500 },
  { name: "Green Valley Villa", sales: 5, price: 2500 },
  { name: "Tech Park Warehouse", sales: 2, price: 4000 },
  { name: "Seaside Resort", sales: 15, price: 7000 },
  { name: "Lakeview Mansion", sales: 3, price: 5000 },
  // Add more sales data for properties
];

export const activityData = [
  {
    date: "2024-11-01",
    propertyViews: 150,
    userRegistrations: 10,
    inquiries: 5,
  },
  {
    date: "2024-11-02",
    propertyViews: 200,
    userRegistrations: 12,
    inquiries: 8,
  },
  {
    date: "2024-11-03",
    propertyViews: 180,
    userRegistrations: 8,
    inquiries: 6,
  },
  {
    date: "2024-11-04",
    propertyViews: 210,
    userRegistrations: 15,
    inquiries: 7,
  },
  {
    date: "2024-11-05",
    propertyViews: 250,
    userRegistrations: 18,
    inquiries: 10,
  },
  // Add more daily activity data
];

export const userData = [
  {
    name: "Alice Smith",
    city: "New York",
    country: "USA",
    viewedProperties: 5,
    savedProperties: 2,
  },
  {
    name: "Bob Johnson",
    city: "Mumbai",
    country: "India",
    viewedProperties: 3,
    savedProperties: 1,
  },
  {
    name: "Charlie Williams",
    city: "Berlin",
    country: "Germany",
    viewedProperties: 4,
    savedProperties: 3,
  },
  {
    name: "David Brown",
    city: "Sydney",
    country: "Australia",
    viewedProperties: 6,
    savedProperties: 4,
  },
  {
    name: "Eve Clark",
    city: "Toronto",
    country: "Canada",
    viewedProperties: 2,
    savedProperties: 1,
  },
  // Add more users
];

export const propertyData = [
  {
    name: "Downtown Office Complex",
    type: "Commercial",
    country: "USA",
    city: "New York",
    distanceFromAirport: "10 km",
    services: ["Wi-Fi", "Air Conditioning", "24/7 Security"],
    views: 1200,
    price: 3500,
    status: "Available",
    area: 2500, // in sq ft
    broker: "John Doe",
  },
  {
    name: "Green Valley Villa",
    type: "Residential",
    country: "India",
    city: "Mumbai",
    distanceFromAirport: "30 km",
    services: ["Swimming Pool", "Gym", "Garden"],
    views: 850,
    price: 2500,
    status: "Sold",
    area: 3000,
    broker: "Priya Sharma",
  },
  {
    name: "Tech Park Warehouse",
    type: "Industrial",
    country: "Germany",
    city: "Berlin",
    distanceFromAirport: "50 km",
    services: ["Storage", "Loading Dock", "Security Cameras"],
    views: 550,
    price: 4000,
    status: "Available",
    area: 8000,
    broker: "David Kline",
  },
  {
    name: "Seaside Resort",
    type: "Commercial",
    country: "Australia",
    city: "Sydney",
    distanceFromAirport: "5 km",
    services: ["Spa", "Bar", "Conference Room"],
    views: 2200,
    price: 7000,
    status: "Available",
    area: 6000,
    broker: "Emma Lee",
  },
  {
    name: "Lakeview Mansion",
    type: "Residential",
    country: "Canada",
    city: "Toronto",
    distanceFromAirport: "15 km",
    services: ["Private Lake", "Sauna", "Security System"],
    views: 1350,
    price: 5000,
    status: "Available",
    area: 5000,
    broker: "Sophia Carter",
  },
  // More properties can be added here
];
