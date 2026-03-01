import React from "react";

const Toast = ({ message, type }) => {
  const bgColor =
    type === "error"
      ? "bg-red-500"
      : type === "success"
      ? "bg-[#85DF00]"
      : "bg-blue-500";
  return (
    <div
      className={`fixed top-4 right-4 px-6 py-3 rounded-lg text-[#FFFFFF] ${bgColor} shadow-lg`}
    >
      {message}
    </div>
  );
};

export default Toast;
