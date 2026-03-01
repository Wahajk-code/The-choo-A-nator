import React from "react";
import { Label, Input, ErrorText } from "./ui/FormBits";
import { useTranslations } from "next-intl";

const CardDetails = ({ register, errors }) => {
  const t = useTranslations("PadForm");

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="cardholderName">{t("section2.holder")}</Label>
        <Input
          id="cardholderName"
          placeholder={t("section2.holderPH")}
          {...register("cardholderName")}
          required
        />
        <ErrorText>{errors.cardholderName?.message}</ErrorText>
      </div>
      <div>
        <Label htmlFor="cardNumber">{t("section2.cardNumber")}</Label>
        <Input
          id="cardNumber"
          placeholder={t("section2.cardNumberPH")}
          {...register("cardNumber")}
          required
        />
        <ErrorText>{errors.cardNumber?.message}</ErrorText>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="cardExpiry">{t("section2.cardExpiry")}</Label>
          <Input
            id="cardExpiry"
            placeholder={t("section2.cardExpiryPH")}
            {...register("cardExpiry")}
            required
          />
          <ErrorText>{errors.cardExpiry?.message}</ErrorText>
        </div>
        <div>
          <Label htmlFor="cardCvc">{t("section2.cardCvc")}</Label>
          <Input
            id="cardCvc"
            placeholder={t("section2.cardCvcPH")}
            {...register("cardCvc")}
            required
          />
          <ErrorText>{errors.cardCvc?.message}</ErrorText>
        </div>
      </div>
    </div>
  );
};

export default CardDetails;
