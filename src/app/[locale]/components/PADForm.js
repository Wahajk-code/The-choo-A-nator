import { useStripe, useElements } from '@stripe/react-stripe-js'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import Toast from './Toast'
import { submitAgreement, createSetupIntent } from '../lib/padAPI'
import { Label, Input, Textarea, ErrorText } from './ui/FormBits'
import CardDetails from './CardDetails'
import SignatureField from './SignatureField'
import Button from './ui/Buttons'
import { PDFDocument, PDFName } from 'pdf-lib'
import { useTranslations } from 'next-intl'

export default function PADForm () {
  const t = useTranslations('PadForm')
  const stripe = useStripe()
  const elements = useElements()

  const [toast, setToast] = useState({ message: '', type: '' })
  const notify = (message, type = 'info', autoCloseMs = 4000) => {
    setToast({ message, type })
    if (autoCloseMs) {
      setTimeout(() => setToast({ message: '', type: '' }), autoCloseMs)
    }
  }

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors }
  } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      email:'',
      address: '',
      paymentMethod: 'card',
      cardholderName: '',
      accountHolderName: '',
      institutionNumber: '',
      transitNumber: '',
      accountNumber: '',
      agreeNoticeWaiver: false,
      agreeCancellation: false,
      agreeDeclaration: false,
      date: new Date().toISOString().slice(0, 10)
    }
  })

  const [pmType, setPmType] = useState('card')
  const paymentMethod = watch('paymentMethod')
  useEffect(() => setPmType(paymentMethod), [paymentMethod])

  const [submitting, setSubmitting] = useState(false)
  const [signatureData, setSignatureData] = useState(null)

  const onSubmit = handleSubmit(async data => {
    // Log raw form data
    console.log(
      'Raw Form Data:',
      JSON.stringify(
        {
          ...data,
          signature: signatureData ? 'Signature Data URL (PNG)' : null
        },
        null,
        2
      )
    )

    try {
      if (!data.fullName?.trim()) {
        setError('fullName', { message: 'Full name is required' })
        notify('Full name is required', 'error')
        return
      }
      const phoneDigits = (data.phone || '').replace(/[^0-9+]/g, '')
      if (phoneDigits.length < 7) {
        setError('phone', { message: 'Valid phone number is required' })
        notify('Valid phone number is required', 'error')
        return
      }
      if (!data.email || data.email.length < 5) {
        setError('email', { message: 'Email is required' })
        notify('Email is required', 'error')
        return
      }
      if (!data.address || data.address.length < 5) {
        setError('address', { message: 'Address is required' })
        notify('Address is required', 'error')
        return
      }
      if (!signatureData) {
        notify('Signature is required', 'error')
        return
      }
      if (
        !data.agreeNoticeWaiver ||
        !data.agreeCancellation ||
        !data.agreeDeclaration
      ) {
        notify('You must accept all acknowledgements', 'error')
        return
      }
      if (data.paymentMethod === 'bank') {
        if (!data.accountHolderName?.trim()) {
          setError('accountHolderName', {
            message: 'Account holder name is required'
          })
          notify('Account holder name is required', 'error')
          return
        }
        if (
          !data.institutionNumber ||
          !/^\d{3}$/.test(data.institutionNumber)
        ) {
          setError('institutionNumber', {
            message: 'Institution number must be 3 digits'
          })
          notify('Institution number must be 3 digits', 'error')
          return
        }
        if (!data.transitNumber || !/^\d{5}$/.test(data.transitNumber)) {
          setError('transitNumber', {
            message: 'Transit number must be 5 digits'
          })
          notify('Transit number must be 5 digits', 'error')
          return
        }
        if (!data.accountNumber || !/^\d{7,12}$/.test(data.accountNumber)) {
          setError('accountNumber', {
            message: 'Account number must be 7-12 digits'
          })
          notify('Account number must be 7-12 digits', 'error')
          return
        }
      }

      setSubmitting(true)

      let intent = null
      let confirmed = null

      if (data.paymentMethod === 'card') {


        if (!data.cardholderName || data.cardholderName.trim().length < 2) {
          setError('cardholderName', {
            message: 'Cardholder name is required'
          })
          notify('Cardholder name is required', 'error')
          setSubmitting(false)
          return
        }

        // Mock Stripe confirmCardSetup for logging
        confirmed = {
          setupIntent: {
            id: 'mock_setup_intent_id',
            payment_method: 'mock_payment_method_id'
          }
        }
        console.log(
          'Mock Stripe confirmCardSetup:',
          JSON.stringify(confirmed, null, 2)
        )
      }
      const ipResponse = await fetch('https://api.ipify.org?format=json')
      const ipData = await ipResponse.json()
      const userIp = ipData.ip

      // Local PDF generation with signature
      const templateBytes = await fetch('/template.pdf').then(res =>
        res.arrayBuffer()
      )
      const pdfDoc = await PDFDocument.load(templateBytes)
      // Get form object from the PDF
      const form = pdfDoc.getForm()
      notify("Form_template loaded",'info',3000)
      console.log("Form template laoded...")

      const fields = form.getFields();
      fields.forEach((f) => {
        console.log(f.getName());
      });

      // Fill fields
      form.getTextField('text_2ocex').setText(data.fullName) // full_name
      form.getTextField('text_3jshb').setText(data.phone) // personalInfo.phone
      if (data.paymentMethod === 'bank') {
        form.getTextField('text_4jwdm').setText(data.institutionNumber) // institutionNumber
        form.getTextField('text_5nrtn').setText(data.transitNumber) // transitNumber
        form.getTextField('text_6etqt').setText(data.accountNumber) // accountNumber
      }
      if (data.paymentMethod === 'card') {
        form
          .getTextField('text_4jwdm')
          .setText(' N/A - Payé par carte de crédit') // institutionNumber
        form
          .getTextField('text_5nrtn')
          .setText(' N/A - Payé par carte de crédit') // transitNumber
        form.getTextField('text_6etqt').setText(' N/A - Payé par carte de crédit') // accountNumber
      }
      // Fill the field with the IP instead of dummy
      form.getTextField('text_7xnwi').setText(userIp)
      // form.getTextField('text_7ymkl').setText(response.public_id)

      form.getTextField('text_8pqtx').setText(data.date) // submitted_at
      const pngImage = await pdfDoc.embedPng(signatureData)
      const page = pdfDoc.getPage(0)
      const { width } = page.getSize()
      page.drawImage(pngImage, {
        x: width - 197,
        y: 60,
        width: 120,
        height: 40
      })
      form.flatten()
      pdfDoc.catalog.delete(PDFName.of('AcroForm'))
      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      // console.log(url)
      // window.open(url, '_blank')

      // Submit to "backend" (logs data)
      const response = await submitAgreement({
        fullName: data.fullName,
        phone: data.phone,
        email:data.email,
        address: data.address,
        paymentMethod: data.paymentMethod,
        stripe:
          data.paymentMethod === 'card' && confirmed?.setupIntent
            ? {
                setupIntentId: confirmed.setupIntent.id || null,
                paymentMethodId: confirmed.setupIntent.payment_method || null,
                clientSecret: intent?.clientSecret || null,
                customerId: intent?.customerId || null
              }
            : {
                setupIntentId: null,
                paymentMethodId: null,
                clientSecret: null,
                customerId: null
              },
        voidCheque:
          data.paymentMethod === 'bank'
            ? {
                accountHolderName: data.accountHolderName,
                institutionNumber: data.institutionNumber,
                transitNumber: data.transitNumber,
                accountNumber: data.accountNumber
              }
            : {
                accountHolderName: data.accountHolderName,
                institutionNumber: "N/A - Payé par carte de crédit",
                transitNumber: "N/A - Payé par carte de crédit",
                accountNumber: "N/A - Payé par carte de crédit"
              },
        legal: {
          noticeWaiver: !!data.agreeNoticeWaiver,
          cancellation: !!data.agreeCancellation,
          declaration: !!data.agreeDeclaration
        },
        date: data.date,
        payee: {
          name: 'Emploi Rapide',
          address: '6300 Av. Auteuil Suite 505, Brossard, QC J4Z 3P2',
          phone: '819-818-3953',
          email: 'info@emploirapide.ca'
        },
        terms: {
          fileOpeningFeeCAD: 350,
          recurringFeePctGross: 10,
          recurringCadenceCard: 'weekly',
          recurringCadenceBank: 'monthly',
          optionalSubsidyFeeCAD: 350,
          padCategory: 'Business PAD'
        },
        userIp: userIp,
        files: [
          new File([pdfBytes], 'signed-agreement.pdf', {
            type: 'application/pdf'
          })
        ],
        signature: signatureData ? signatureData : null
      })

      notify('Agreement submitted successfully', 'success', 5000)

      // URL.revokeObjectURL(url)

      // const a = document.createElement('a')
      // a.href = url
      // a.download = 'signed-agreement.pdf'
      // document.body.appendChild(a)
      // a.click()
      // document.body.removeChild(a)

      // setTimeout(() => {
      //   window.open(url, '_blank')
      //   URL.revokeObjectURL(url)
      // }, 5000)
    } catch (err) {
      console.error('Submission Error:', err)
      notify(err?.message || 'Submission failed', 'error')
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <div className="bg-[#353743] rounded-2xl shadow-xl border border-[#85DF00] p-8 space-y-8 mt-6">
      {toast.message && <Toast message={toast.message} type={toast.type} />}
      <h1 className="text-3xl font-bold text-[#FFFFFF]">{t("heading")}</h1>

      <form onSubmit={onSubmit} className="space-y-8">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#FFFFFF]">
            {t("section1.title")}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="fullName" className="mb-5">
                {t("section1.name")}
              </Label>
              <Input
                id="fullName"
                placeholder={t("section1.namePH")}
                {...register("fullName")}
                required
              />
              <ErrorText>{errors.fullName?.message}</ErrorText>
            </div>
            <div>
              <Label htmlFor="phone">{t("section1.phone")}</Label>
              <Input
                id="phone"
                placeholder={t("section1.phonePH")}
                {...register("phone")}
                required
              />
              <ErrorText>{errors.phone?.message}</ErrorText>
            </div>
            <div>
              <Label htmlFor="email">{t("section1.email")}</Label>
              <Input
                id="email"
                placeholder={t("section1.emailPH")}
                {...register("email")}
                required
              />
              <ErrorText>{errors.email?.message}</ErrorText>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address">{t("section1.address")}</Label>
              <Textarea
                id="address"
                rows={2}
                placeholder={t("section1.addressPH")}
                {...register("address")}
                required
              />
              <ErrorText>{errors.address?.message}</ErrorText>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#FFFFFF]">
            {t("section2.title")}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label
              className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                pmType === "card"
                  ? "border-[#85DF00] bg-[#6bb300]"
                  : "border-[#FFFFFF]"
              }`}
            >
              <input
                type="radio"
                value="card"
                {...register("paymentMethod")}
                defaultChecked
              />
              <span className="font-medium text-[#FFFFFF]">
                {t("section2.creditCard")}
              </span>
            </label>
            <label
              className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                pmType === "bank"
                  ? "border-[#85DF00] bg-[#6bb300]"
                  : "border-[#FFFFFF]"
              }`}
            >
              <input type="radio" value="bank" {...register("paymentMethod")} />
              <span className="font-medium text-[#FFFFFF]">
                {t("section2.bankAccount")}
              </span>
            </label>
          </div>

          {pmType === "card" && (
            <CardDetails register={register} errors={errors} />
          )}

          {pmType === "bank" && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-[#FFFFFF]">
                {t("section2.void")}
              </h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <Label htmlFor="accountHolderName">
                    {t("section2.holder")}
                  </Label>
                  <Input
                    id="accountHolderName"
                    placeholder={t("section2.holderPH")}
                    {...register("accountHolderName")}
                    required
                  />
                  <ErrorText>{errors.accountHolderName?.message}</ErrorText>
                </div>
                <div>
                  <Label htmlFor="institutionNumber">
                    {t("section2.institution")}
                  </Label>
                  <Input
                    id="institutionNumber"
                    placeholder={t("section2.institutionPH")}
                    {...register("institutionNumber")}
                    required
                  />
                  <ErrorText>{errors.institutionNumber?.message}</ErrorText>
                </div>
                <div>
                  <Label htmlFor="transitNumber">{t("section2.transit")}</Label>
                  <Input
                    id="transitNumber"
                    placeholder={t("section2.transitPH")}
                    {...register("transitNumber")}
                    required
                  />
                  <ErrorText>{errors.transitNumber?.message}</ErrorText>
                </div>
                <div>
                  <Label htmlFor="accountNumber">{t("section2.number")}</Label>
                  <Input
                    id="accountNumber"
                    placeholder={t("section2.numberPH")}
                    {...register("accountNumber")}
                    required
                  />
                  <ErrorText>{errors.accountNumber?.message}</ErrorText>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#FFFFFF]">
            {t("section3.title")}
          </h2>
          <ul className="list-disc pl-5 text-sm text-[#FFFFFF] space-y-2">
            <li>
              <strong>{t("section3.title1")}: </strong>
              {t("section3.sub1")}
            </li>
            <li>
              <strong>{t("section3.title2")}: </strong>
              {t("section3.sub2")}
            </li>
            <li>
              <strong>{t("section3.title3")}: </strong>
              {t("section3.sub3")}
            </li>
            <li>
              <strong>{t("section3.title4")}: </strong>
              {t("section3.sub4")}
            </li>
            <li>
              <strong>{t("section3.title5")}: </strong>
              {t("section3.sub5")}
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#FFFFFF]">
            {t("section4.title")}
          </h2>
          <div className="space-y-4">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register("agreeNoticeWaiver")}
                className="mt-1 custom-checkbox"
              />
              <span className="text-sm text-[#FFFFFF]">
                {t("section4.sub1")}
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register("agreeCancellation")}
                className="mt-1 custom-checkbox"
              />
              <span className="text-sm text-[#FFFFFF]">
                {t("section4.sub2")}
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register("agreeDeclaration")}
                className="mt-1 custom-checkbox"
              />
              <span className="text-sm text-[#FFFFFF]">
                {t("section4.sub3")}
              </span>
            </label>
          </div>
        </div>

        <div className="space-y-6">
          <SignatureField
            onSignatureChange={setSignatureData}
            error={errors.signature?.message}
          />
        </div>

        <div className="space-y-6">
          <Label htmlFor="date">{t("section5.date")}</Label>
          <Input id="date" type="date" {...register("date")} required />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#FFFFFF]">
            {t("message")} | All rights reserved © 2025 ClicRecrute
          </p>
          <Button type="submit" disabled={submitting}>
            {submitting ? t("submitting") : t("submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
