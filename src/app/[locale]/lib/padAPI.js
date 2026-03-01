export const createSetupIntent = async (data) => {
  console.log("createSetupIntent - Form Data:", JSON.stringify(data, null, 2));
  return {
    clientSecret: null,
    customerId: null,
  };
};
export const submitAgreement = async (data) => {
  console.log("submitAgreement - Form Data:", JSON.stringify(data, null, 2));

  const formData = new FormData();

  // Build JSON payload
  const payload = {
    personalInfo: {
      firstName: data.fullName || "",
      lastName: "", // Assuming fullName is used as firstName; adjust if split
      email: data.email || "",
      phone: data.phone || "",
      address: {
        street: data.address || "",
        city: data.address?.city || "",
        state: data.address?.state || "",
        postalCode: data.address?.postalCode || "",
        country: data.address?.country || "",
      },
    },
    paymentMethod: {
      type: data.paymentMethod,
      cardDetails:
        data.paymentMethod === "card"
          ? {
              cardholderName: data.cardDetails?.cardholderName || "",
              cardNumber: data.cardDetails?.cardNumber || "",
              cardExpiry: data.cardDetails?.cardExpiry || "",
              cardCvc: data.cardDetails?.cardCvc || "",
            }
          : null,
      voidCheque:
        data.paymentMethod === "bank"
          ? {
              accountHolderName:
                data.voidCheque?.accountHolderName || data.fullName || "N/A",
              institutionNumber: data.voidCheque?.institutionNumber || "000",
              transitNumber: data.voidCheque?.transitNumber || "00000",
              accountNumber: data.voidCheque?.accountNumber || "000000000",
            }
          : {
              accountHolderName: "N/A - Payé par carte de crédit",
              institutionNumber: "N/A - Payé par carte de crédit",
              transitNumber: "N/A - Payé par carte de crédit",
              accountNumber: "N/A - Payé par carte de crédit",
            },
    },
    signature: {
      date: data.date || new Date().toISOString().split("T")[0],
      signatureData: data.signature || null,
    },
    legal: {
      noticeWaiver: data.legal?.noticeWaiver || false,
      cancellation: data.legal?.cancellation || false,
      declaration: data.legal?.declaration || false,
    },
    terms: data.terms || {
      fileOpeningFeeCAD: 350,
      recurringFeePctGross: 10,
      recurringCadenceCard: "weekly",
      recurringCadenceBank: "monthly",
      optionalSubsidyFeeCAD: 350,
      padCategory: "Business PAD",
    },
    userIp: data.userIp || "",
  };

  // Append JSON payload
  formData.append("data", JSON.stringify(payload));

  // Append files if any
  if (data.files && data.files.length > 0) {
    data.files.forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });
  }

  console.log(
    `url: ${process.env.NEXT_PUBLIC_API_HOST}/api/forms/clic/submit/`
  );
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_HOST}/api/forms/clic/submit/`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();
    console.log("API Response:", result);
    return result;
  } catch (error) {
    console.error("Error submitting agreement:", error);
    return { ok: false, error: error.message };
  }
};
