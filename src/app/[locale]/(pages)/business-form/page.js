"use client";
import React, { useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { stripePromise } from "../../lib/stripeClient";
import PADForm from "../../components/PADForm";
import Image from "next/image";
import LanguageSwitcher from "../../components/LanguageSwitcher";

export default function BusinessForm() {
  const [options] = useState({ appearance: { theme: "stripe" } });

  return (
    <div className="min-h-screen bg-[#353743] py-2 flex flex-col items-center">
      <LanguageSwitcher />
      <div className="mb-2 mt-7">
        <Image
          src="/misc/logo.png"
          alt="ClicRecrute Logo"
          width={300}
          height={80}
          className="object-cover"
        />
      </div>

      <div className="w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <Elements stripe={stripePromise} options={options}>
          <PADForm />
        </Elements>
      </div>
    </div>
  );
}
