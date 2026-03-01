import React, { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Label, ErrorText } from "./ui/FormBits";
import { useTranslations } from "next-intl";

const SignatureField = ({ onSignatureChange, error }) => {
  const t = useTranslations("PadForm.section5");
  const sigRef = useRef();

  const clear = () => {
    sigRef.current.clear();
    onSignatureChange(null);
  };

  return (
    <div>
      <Label>{t("title")}</Label>
      <div className="border border-[#85DF00] rounded-lg overflow-hidden">
        <SignatureCanvas
          ref={sigRef}
          penColor="#FFFFFF"
          canvasProps={{ className: "w-full h-32" }}
          onEnd={() => onSignatureChange(sigRef.current.toDataURL("image/png"))}
        />
      </div>
      <button
        type="button"
        onClick={clear}
        className="mt-2 text-sm text-[#85DF00] hover:text-[#FFFFFF] hover:underline"
      >
        {t("clear")}
      </button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
};

export default SignatureField;
