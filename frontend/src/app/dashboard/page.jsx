"use client";
import React, { useState, useEffect } from "react";
import { Pie, Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
} from "chart.js";

import {

  cardData,

  pieChartData,
  propertyChartData,
  servicesChartData,
  queriesData,
  countryData,
  mostViewedProperties,
  activityData,
  featureData,
  propertyData,
} from "@/testdata/overview-data";
import {
  FaSearch,
  FaPhone,
  FaCalendarAlt,
  FaQuestionCircle,
} from "react-icons/fa";
import Cookies from "js-cookie";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
);



const salesOverTimeData = {
  labels: activityData.map((data) => data.date),
  datasets: [
    {
      label: "Property Views",
      data: activityData.map((data) => data.propertyViews),
      borderColor: "#10B981",
      fill: false,
    },
    {
      label: "User Registrations",
      data: activityData.map((data) => data.userRegistrations),
      borderColor: "#F59E0B",
      fill: false,
    },
    {
      label: "Inquiries",
      data: activityData.map((data) => data.inquiries),
      borderColor: "#EF4444",
      fill: false,
    },
  ],
};

import { useAuthContext } from "@/context/AuthContext";

const DashboardPage = () => {
  const { getAnalytics, tokenLoading } = useAuthContext();
  const [ucardData, setCardData] = useState([]);
  const [userRole, setUserRole] = useState("");

  const [uloading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("token");
    const role = Cookies.get("role");

    if (!token) {
      Router.push("/login");
    }
    setUserRole(role);

    setLoading(true);
    (async () => {
      const data = await getAnalytics(token);
      console.log("data", data);
      setCardData(data);
      setLoading(false);
    })();
  }, [tokenLoading]);


  return (
    <div className="flex w-full flex-col gap-10 p-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cardData.map((item, index) => {
          const Icon = item.icon;

          if (userRole === "admin") {
            return (
              <div
                key={index}
                className="flex h-40 transform flex-col items-center justify-center rounded-lg bg-white p-4 shadow-md transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                <div className="mb-4 text-4xl text-[#022d42]">
                  <Icon />
                </div>
                <h2 className="text-lg font-semibold text-gray-800">
                  {item.label}
                </h2>
                {
                  item.key === "serviceCount" && (
                    <p className="text-4xl font-bold text-[#022d42]">{ucardData?.serviceCount}</p>
                  )
                }
                {
                  item.key === "propertyCount" && (
                    <p className="text-4xl font-bold text-[#022d42]">{ucardData?.propertyCount}</p>
                  )
                }
                {
                  item.key === "resellPropertyCount" && (
                    <p className="text-4xl font-bold text-[#022d42]">{ucardData?.resellPropertyCount}</p>
                  )
                }
                {
                  item.key === "agentCount" && (
                    <p className="text-4xl font-bold text-[#022d42]">{ucardData?.agentCount}</p>
                  )
                }
                {/* <p className="text-4xl font-bold text-[#022d42]">{item.value}</p> */}
              </div>
            );
          } else {
            if (item.key === "resellPropertyCount") {



              return (
                <div
                  key={index}
                  className="flex h-40 transform flex-col items-center justify-center rounded-lg bg-white p-4 shadow-md transition-all duration-300 hover:scale-105 hover:shadow-lg"
                >
                  <div className="mb-4 text-4xl text-[#022d42]">
                    <Icon />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {item.label}
                  </h2>
                  {
                    item.key === "resellPropertyCount" && (
                      <p className="text-4xl font-bold text-[#022d42]">{ucardData?.resellPropertyCount}</p>
                    )
                  }
                </div>
              );
            }
          }
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Property Trends
          </h2>
          <Line data={propertyChartData} />
        </div>
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Services Trends
          </h2>
          <Line data={servicesChartData} />
        </div>
        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Data Overview
          </h2>
          <Pie data={pieChartData} />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <CountryWiseAnalysis />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <MostViewedProperties />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Data over time
          </h2>
          <Line data={salesOverTimeData} />
        </div>

        {/* <TotalQueriesCard /> */}

        {/* <div className="col-span-full">
          <QueriesTable className="col-span-full" />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Views Data
          </h2>
          <Bar data={topPropertiesData} />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Feature Preferred
          </h2>
          <Pie data={featureDistributionData} />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Current Status
          </h2>
          <Doughnut data={propertyStatusData} />
        </div> */}
      </div>
    </div>
  );
};

const TotalQueriesCard = () => {
  const totalQueries = queriesData;
  return (
    <div className="flex h-40 flex-col items-center justify-center rounded-lg bg-white p-4 shadow-md hover:scale-105 hover:shadow-lg">
      <div className="mb-4 text-4xl text-[#022d42]">
        <FaQuestionCircle />
      </div>
      <h2 className="text-lg font-semibold text-gray-800">Total Queries</h2>
      <p className="text-4xl font-bold text-[#022d42]">
        {Object.keys(totalQueries).length}
      </p>
    </div>
  );
};

const QueriesTable = () => {
  const queries = queriesData;
  const [searchTerm, setSearchTerm] = useState("");
  const [sortedBy, setSortedBy] = useState("name");
  const [ascending, setAscending] = useState(true);

  const handleSort = (column) => {
    setSortedBy(column);
    setAscending((prev) => (prev === column ? !prev : true));
  };

  const filteredQueries = queries
    .filter(
      (query) =>
        query.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        query.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        query.property.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (ascending) {
        return a[sortedBy] > b[sortedBy] ? 1 : -1;
      }
      return a[sortedBy] < b[sortedBy] ? 1 : -1;
    });

  return (
    <div className="w-full  rounded-lg bg-white p-6 shadow-md  overflow-x-auto">
      <h2 className="mb-4 text-xl font-semibold text-gray-800">
        Query Details
      </h2>
      <div className="mb-4 flex items-center space-x-4">
        <div className="relative w-full">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            placeholder="Search by Name, Email, or Property"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="absolute right-3 top-3 text-gray-400" />
        </div>
      </div>

      <table className="w-full text-left text-sm text-gray-500">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th
              className="cursor-pointer px-4 py-3"
              onClick={() => handleSort("name")}
            >
              <div className="flex items-center">
                <span>Name</span>
                {sortedBy === "name" && (ascending ? " 🔼" : " 🔽")}
              </div>
            </th>
            <th
              className="cursor-pointer px-4 py-3"
              onClick={() => handleSort("email")}
            >
              <div className="flex items-center">
                <span>Email</span>
                {sortedBy === "email" && (ascending ? " 🔼" : " 🔽")}
              </div>
            </th>
            <th
              className="cursor-pointer px-4 py-3"
              onClick={() => handleSort("property")}
            >
              <div className="flex items-center">
                <span>Property</span>
                {sortedBy === "property" && (ascending ? " 🔼" : " 🔽")}
              </div>
            </th>
            <th
              className="cursor-pointer px-4 py-3"
              onClick={() => handleSort("status")}
            >
              <div className="flex items-center">
                <span>Status</span>
                {sortedBy === "status" && (ascending ? " 🔼" : " 🔽")}
              </div>
            </th>
            <th
              className="cursor-pointer px-4 py-3"
              onClick={() => handleSort("date")}
            >
              <div className="flex items-center">
                <span>Date</span>
                {sortedBy === "date" && (ascending ? " 🔼" : " 🔽")}
              </div>
            </th>
            <th className="px-4 py-3">Contact</th>
            <th className="px-4 py-3">Query Type</th>
          </tr>
        </thead>
        <tbody>
          {filteredQueries.map((query, index) => (
            <tr key={index} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3">{query.name}</td>
              <td className="px-4 py-3">{query.email}</td>
              <td className="px-4 py-3">{query.property}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-1 ${query.status === "Resolved"
                    ? "bg-green-500 text-white"
                    : "bg-yellow-500 text-white"
                    }`}
                >
                  {query.status}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-gray-400" />
                  <span>{new Date(query.date).toLocaleDateString()}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center space-x-2">
                  <FaPhone className="text-gray-400" />
                  <span>{query.contact}</span>
                </div>
              </td>
              <td className="px-4 py-3">{query.queryType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CountryWiseAnalysis = () => {
  const chartData = {
    labels: Object.keys(countryData),
    datasets: [
      {
        label: "Queries by Country",
        data: Object.values(countryData),
        backgroundColor: [
          "#4F46E5",
          "#10B981",
          "#F59E0B",
          "#EF4444",
          "#8B5CF6",
        ],
      },
    ],
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-md">
      <h2 className="mb-4 text-xl font-semibold text-gray-800">
        Place wise data
      </h2>
      <Pie data={chartData} />
    </div>
  );
};

const MostViewedProperties = () => {
  const [timeframe, setTimeframe] = useState("lastMonth"); // Default: Last Month
  const [filteredData, setFilteredData] = useState([]);

  // Filter the data based on the selected timeframe
  useEffect(() => {
    let filtered = [...mostViewedProperties];

    const currentDate = new Date();
    const lastWeek = new Date(currentDate.setDate(currentDate.getDate() - 7));
    const lastMonth = new Date(
      currentDate.setMonth(currentDate.getMonth() - 1),
    );
    const lastYear = new Date(
      currentDate.setFullYear(currentDate.getFullYear() - 1),
    );

    if (timeframe === "lastWeek") {
      filtered = filtered.filter(
        (property) => new Date(property.date) >= lastWeek,
      );
    } else if (timeframe === "lastMonth") {
      filtered = filtered.filter(
        (property) => new Date(property.date) >= lastMonth,
      );
    } else if (timeframe === "lastYear") {
      filtered = filtered.filter(
        (property) => new Date(property.date) >= lastYear,
      );
    }

    // Sort by views descending and take the top 5
    filtered.sort((a, b) => b.views - a.views);
    setFilteredData(filtered.slice(0, 5));
  }, [timeframe]);

  // Chart Data Preparation
  const chartData = {
    labels: filteredData.map((item) => item.name),
    datasets: [
      {
        label: "Views",
        data: filteredData.map((item) => item.views),
        backgroundColor: "#4F46E5", // Customize bar color
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-md">
      <h2 className="mb-4 text-xl font-semibold text-gray-800">
        Most Viewed Properties
      </h2>

      {/* Filter Controls */}
      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setTimeframe("lastWeek")}
          className={`rounded-md px-4 py-2 ${timeframe === "lastWeek" ? "bg-blue-500 text-white" : "bg-gray-300"}`}
        >
          Last Week
        </button>
        <button
          onClick={() => setTimeframe("lastMonth")}
          className={`rounded-md px-4 py-2 ${timeframe === "lastMonth" ? "bg-blue-500 text-white" : "bg-gray-300"}`}
        >
          Last Month
        </button>
        <button
          onClick={() => setTimeframe("lastYear")}
          className={`rounded-md px-4 py-2 ${timeframe === "lastYear" ? "bg-blue-500 text-white" : "bg-gray-300"}`}
        >
          Last Year
        </button>
      </div>

      {/* Bar Chart */}
      <div className="h-72 w-full">
        <Bar
          data={chartData}
          options={{
            responsive: true,
            plugins: { tooltip: { enabled: true } },
          }}
        />
      </div>

      {/* Table View (Optional) */}
      <div className="mt-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-800">
          Property Details
        </h3>
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-3 text-left text-gray-600">Property</th>
              <th className="px-4 py-3 text-left text-gray-600">Country</th>
              <th className="px-4 py-3 text-left text-gray-600">Views</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((property, index) => (
              <tr key={index} className="border-b">
                <td className="px-4 py-3 text-gray-700">{property.name}</td>
                <td className="px-4 py-3 text-gray-700">{property.country}</td>
                <td className="px-4 py-3 text-gray-700">{property.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DashboardPage;
