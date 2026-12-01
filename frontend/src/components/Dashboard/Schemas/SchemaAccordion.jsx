import React from "react";


export default function SchemaAccordion(schemaData={}) {
  return (
    <div className="relative w-full p-4 border border-gray-300 rounded-lg shadow-sm hover:shadow-lg transition-all">
      {/* Display Name */}
      <h3 className="font-semibold text-lg mb-4">{schemaData.name}</h3>

      {/* Accordion for Schema */}
      <details className="mb-2">
        <summary className="cursor-pointer font-medium text-gray-700 bg-gray-200 px-2 py-1 rounded">
          Schema
        </summary>
        <ul className="list-disc list-inside bg-gray-100 p-2 rounded-md">
          {Object.entries(schemaData.schema || {}).map(([key, value]) => (
            <li key={key} className="text-sm">
              <span className="font-semibold">{key}</span>: {value}
            </li>
          ))}
        </ul>
      </details>

      {/* Accordion for Extras */}
      <details className="mb-2">
        <summary className="cursor-pointer font-medium text-gray-700 bg-gray-200 px-2 py-1 rounded">
          Extras
        </summary>
        <ul className="list-disc list-inside bg-gray-100 p-2 rounded-md">
          {Object.entries(schemaData.extras || {}).map(([key, value]) => (
            <li key={key} className="text-sm">
              <span className="font-semibold">{key}</span>: {value}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
