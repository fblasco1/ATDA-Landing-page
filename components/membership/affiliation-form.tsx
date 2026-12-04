"use client";

import { cloneElement, useState, type FormEvent, type ReactElement } from "react";
import { PrivacyConsent } from "@/components/legal/privacy-consent";
import { buttonClass } from "@/components/ui/button";
import { formInputClass, formInputErrorClass } from "@/components/ui/form-styles";
import { dniError, phoneError } from "@/lib/enrollments/buyer";

type Status = "idle" | "submitting" | "success" | "error";

const FIELD_ORDER = [
  "fullName",
  "email",
  "dni",
  "phone",
  "profession",
  "organization",
  "roleTitle",
  "motivation",
  "privacyAccepted",
] as const;

type FieldKey = (typeof FIELD_ORDER)[number];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AffiliationForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const validate = (form: HTMLFormElement) => {
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const errors: Partial<Record<FieldKey, string>> = {};

    if ((data.fullName ?? "").trim().length < 2) errors.fullName = "Ingresá tu nombre y apellido.";
    if (!EMAIL.test((data.email ?? "").trim())) errors.email = "Email inválido.";
    const dniMessage = dniError(data.dni ?? "");
    if (dniMessage) errors.dni = dniMessage;
    const phoneMessage = phoneError(data.phone ?? "");
    if (phoneMessage) errors.phone = phoneMessage;
    if (!(data.profession ?? "").trim()) errors.profession = "Ingresá tu profesión.";
    if (!privacyAccepted) errors.privacyAccepted = "Tenés que aceptar la política de privacidad.";

    setFieldErrors(errors);
    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    const form = event.currentTarget;
    const errors = validate(form);
    const firstInvalid = FIELD_ORDER.find((key) => errors[key]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setStatus("submitting");
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const response = await fetch("/api/membership/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, privacyAccepted: "on" }),
      });
      const result = (await response.json()) as { error?: string; ok?: boolean };
      if (!response.ok) {
        setStatus("error");
        setMessage(result.error ?? "No se pudo enviar la solicitud. Intentá de nuevo.");
        return;
      }
      setStatus("success");
      setMessage("Recibimos tu solicitud. El equipo de ATDA la va a revisar y te va a contactar.");
      form.reset();
      setPrivacyAccepted(false);
      setFieldErrors({});
    } catch {
      setStatus("error");
      setMessage("No se pudo enviar la solicitud. Revisá tu conexión e intentá de nuevo.");
    }
  };

  const clearError = (key: FieldKey) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const disabled = status === "submitting" || status === "success";
  const errorCount = Object.keys(fieldErrors).length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative space-y-5 rounded-xl border border-gray-800 bg-gray-800/60 p-6 md:p-8"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nombre y apellido" htmlFor="fullName" required error={fieldErrors.fullName}>
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            disabled={disabled}
            className={`${formInputClass} ${fieldErrors.fullName ? formInputErrorClass : ""}`}
            onChange={() => clearError("fullName")}
          />
        </Field>
        <Field label="Email" htmlFor="email" required error={fieldErrors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={disabled}
            className={`${formInputClass} ${fieldErrors.email ? formInputErrorClass : ""}`}
            onChange={() => clearError("email")}
          />
        </Field>
        <Field label="DNI" htmlFor="dni" required error={fieldErrors.dni}>
          <input
            id="dni"
            name="dni"
            inputMode="numeric"
            autoComplete="off"
            required
            disabled={disabled}
            className={`${formInputClass} ${fieldErrors.dni ? formInputErrorClass : ""}`}
            onChange={() => clearError("dni")}
          />
        </Field>
        <Field label="Teléfono" htmlFor="phone" required error={fieldErrors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            disabled={disabled}
            className={`${formInputClass} ${fieldErrors.phone ? formInputErrorClass : ""}`}
            onChange={() => clearError("phone")}
          />
        </Field>
        <Field label="Profesión" htmlFor="profession" required error={fieldErrors.profession}>
          <input
            id="profession"
            name="profession"
            autoComplete="off"
            required
            disabled={disabled}
            className={`${formInputClass} ${fieldErrors.profession ? formInputErrorClass : ""}`}
            onChange={() => clearError("profession")}
          />
        </Field>
        <Field label="Organización / empresa (opcional)" htmlFor="organization">
          <input
            id="organization"
            name="organization"
            autoComplete="organization"
            disabled={disabled}
            className={formInputClass}
          />
        </Field>
        <Field label="Cargo / rol (opcional)" htmlFor="roleTitle">
          <input
            id="roleTitle"
            name="roleTitle"
            autoComplete="organization-title"
            disabled={disabled}
            className={formInputClass}
          />
        </Field>
      </div>
      <Field label="¿Por qué querés sumarte a ATDA? (opcional)" htmlFor="motivation">
        <textarea
          id="motivation"
          name="motivation"
          rows={5}
          disabled={disabled}
          className={formInputClass}
          placeholder="Contanos tu vínculo con la tecnología, la industria o el desarrollo productivo…"
        />
      </Field>

      <div>
        <PrivacyConsent
          disabled={disabled}
          checked={privacyAccepted}
          error={fieldErrors.privacyAccepted}
          onChange={(checked) => {
            setPrivacyAccepted(checked);
            clearError("privacyAccepted");
          }}
        />
      </div>

      <div hidden>
        <label>
          Sitio web
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button type="submit" disabled={disabled} className={buttonClass({ className: "w-full md:w-auto" })}>
        {status === "submitting" ? "Enviando…" : status === "success" ? "Solicitud enviada" : "Enviar solicitud"}
      </button>

      <div role="alert" className="min-h-6">
        {errorCount > 0 ? (
          <p className="text-red-400">
            {errorCount === 1 ? "Revisá el campo marcado." : `Revisá los ${errorCount} campos marcados.`}
          </p>
        ) : message ? (
          <p className={status === "success" ? "text-teal-300" : "text-red-400"}>{message}</p>
        ) : null}
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: ReactElement<{ "aria-describedby"?: string; "aria-invalid"?: boolean }>;
}) {
  const errorId = `${htmlFor}-error`;
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm text-gray-400">
        {label}
        {required ? <span className="text-teal-400"> *</span> : null}
      </label>
      {cloneElement(children, {
        "aria-describedby": error ? errorId : undefined,
        "aria-invalid": Boolean(error),
      })}
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
