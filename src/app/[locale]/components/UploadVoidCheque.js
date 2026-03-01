import React from "react";
import { Label } from "./ui/FormBits";

const UploadVoidCheque = ({ selectedFile, onFile }) => (
  <div>
    <Label>Upload Void Cheque</Label>
    <input
      type="file"
      accept="image/*,application/pdf"
      onChange={(e) => onFile(e.target.files[0])}
      className="block w-full text-sm text-[#FFFFFF] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#85DF00] file:text-[#FFFFFF] hover:file:bg-[#6bb300]"
    />
    {selectedFile && (
      <p className="mt-2 text-sm text-[#FFFFFF]">
        Selected: {selectedFile.name}
      </p>
    )}
  </div>
);

export default UploadVoidCheque;
