import React from "react";

const InfiniteScrollLoader = () => {
  return (
    <div className="flex justify-center items-center mt-4">
      <div className="relative flex items-center justify-center h-12 w-12">
        {/* Dots */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className={`absolute h-2 w-2 bg-blue-500 rounded-full animate-bounce`}
            style={{
              transform: `rotate(${i * 45}deg) translate(0, -20px)`,
              animationDelay: `${i * 0.1}s`,
            }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default InfiniteScrollLoader;
