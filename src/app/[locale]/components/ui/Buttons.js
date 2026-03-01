import React from "react";

const Button = ({ children, disabled, type = "button", className = "" }) => (
  <button
    type={type}
    disabled={disabled}
    className={`px-6 py-3 rounded-lg font-bold text-[#353743] bg-[#85DF00] hover:bg-[#6bb300] disabled:opacity-50 disabled:cursor-not-allowed transition ${className}`}
  >
    {children}
  </button>
);

export default Button;
