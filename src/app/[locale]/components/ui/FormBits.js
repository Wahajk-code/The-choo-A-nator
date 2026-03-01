import React from "react";

export const Label = ({ htmlFor, children }) => (
  <label
    htmlFor={htmlFor}
    className="block text-sm font-bold text-[#FFFFFF] mb-2"
  >
    {children}
  </label>
);

export const Input = ({
  id,
  placeholder,
  type = "text",
  required,
  className = "",
  ...props
}) => (
  <input
    id={id}
    type={type}
    placeholder={placeholder}
    required={required}
    className={`w-full px-4 py-2 border border-[#85DF00] rounded-lg focus:border-[#85DF00] focus:ring-1 focus:ring-[#85DF00] text-[#FFFFFF] bg-[#353743] placeholder-[#A9A9A9] outline-none transition ${className}`}
    {...props}
  />
);

export const Textarea = ({
  id,
  rows = 3,
  placeholder,
  required,
  className = "",
  ...props
}) => (
  <textarea
    id={id}
    rows={rows}
    placeholder={placeholder}
    required={required}
    className={`w-full px-4 py-2 border border-[#85DF00] rounded-lg focus:border-[#85DF00] focus:ring-1 focus:ring-[#85DF00] text-[#FFFFFF] bg-[#353743] placeholder-[#A9A9A9] outline-none transition ${className}`}
    {...props}
  />
);

export const ErrorText = ({ children }) => (
  <p className="mt-1 text-sm text-red-400">{children}</p>
);
