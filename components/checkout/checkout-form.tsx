"use client";

import Link from "next/link";
import { cloneElement, useState, type ReactElement } from "react";
import { isFreeCourse, priceModeOf } from "@/lib/courses/pricing";
import { buyerFieldErrors, parseBuyer } from "@/lib/enrollments/buyer";
import { formatARS } from "@/lib/utils";
import type { Course } from "@/lib/sanity/types";
import { buttonClass } from "@/components/ui/button";
import { formInputClass, formInputErrorClass } from "@/components/ui/form-styles";

const FIELD_ORDER = ["name", "email", "dni", "phone", "termsAccepted"] as const;

export function CheckoutForm({ course, paymentEnabled }: { course: Course; paymentEnabled: boolean }) {
  const free = isFreeCourse(course);
  const payOnline = !free && paymentEnabled;
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "done">("idle");
  const [pendingPayment, setPendingPayment] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      courseId: course._id,
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      dni: String(data.get("dni") ?? ""),
      phone: String(data.get("phone") ?? ""),
      website: String(data.get("website") ?? ""),
      termsAccepted: data.get("termsAccepted") === "on",
    };

    const errors: Record<string, string> = { ...buyerFieldErrors(payload) };
    if (!payload.termsAccepted) {
      errors.termsAccepted = "Tenés que aceptar los términos y condiciones.";
    }
    setFieldErrors(errors);
    const firstInvalid = FIELD_ORDER.find((key) => errors[key]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const parsed = parseBuyer(payload);
    if (!parsed.ok) {
      setStatus("error");
      setError(parsed.error);
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch(payOnline ? "/api/checkout/modo" : "/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...parsed.buyer }),
      });
      const result = (await response.json()) as {
        error?: string;
        enrollmentId?: string;
        pendingPayment?: boolean;
      };
      if (!response.ok) {
        throw new Error(
          result.error ?? (payOnline ? "No se pudo iniciar el pago" : "No se pudo registrar la inscripción"),
        );
      }
      if (payOnline && result.enrollmentId) {
        window.location.href = `/checkout/modo/${result.enrollmentId}`;
        return;
      }
      setPendingPayment(Boolean(result.pendingPayment));
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Error inesperado");
    }
  };

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  if (status === "done") {
    return (
      <div className="rounded-xl border border-gray-700 bg-gray-800 p-6 shadow-xl" role="status">
        <p className="text-lg font-semibold text-white">¡Listo, ya estás inscripto/a!</p>
        <p className="mt-2 text-gray-400">
          {pendingPayment
            ? `Recibimos tu inscripción a ${course.title}. El pago online se suma más adelante; el equipo de ATDA te va a escribir para confirmarla.`
            : `Registramos tu inscripción a ${course.title}. El equipo de ATDA te va a escribir con los detalles.`}
        </p>
      </div>
    );
  }

  const errorCount = Object.keys(fieldErrors).length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative space-y-4 rounded-xl border border-gray-700 bg-gray-800 p-6 shadow-xl"
    >
      <PriceSummary course={course} />
      <Field label="Nombre y apellido" htmlFor="name" error={fieldErrors.name}>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          className={`${formInputClass} ${fieldErrors.name ? formInputErrorClass : ""}`}
          onChange={() => clearError("name")}
        />
      </Field>
      <Field label="Email" htmlFor="email" error={fieldErrors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={`${formInputClass} ${fieldErrors.email ? formInputErrorClass : ""}`}
          onChange={() => clearError("email")}
        />
      </Field>
      <Field label="DNI" htmlFor="dni" error={fieldErrors.dni}>
        <input
          id="dni"
          name="dni"
          autoComplete="off"
          inputMode="numeric"
          maxLength={8}
          required
          className={`${formInputClass} ${fieldErrors.dni ? formInputErrorClass : ""}`}
          onChange={() => clearError("dni")}
        />
      </Field>
      <Field label="Teléfono" htmlFor="phone" error={fieldErrors.phone}>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          className={`${formInputClass} ${fieldErrors.phone ? formInputErrorClass : ""}`}
          onChange={() => clearError("phone")}
        />
      </Field>
      <div hidden>
        <label>
          Sitio web
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label htmlFor="termsAccepted" className="flex items-start gap-3 text-left text-sm text-gray-300">
          <input
            id="termsAccepted"
            name="termsAccepted"
            type="checkbox"
            required
            aria-invalid={fieldErrors.termsAccepted ? true : undefined}
            aria-describedby={fieldErrors.termsAccepted ? "termsAccepted-error" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-gray-500 bg-gray-900 accent-blue-600"
            onChange={() => clearError("termsAccepted")}
          />
          <span>
            Leí y acepto los{" "}
            <Link href="/terminos" target="_blank" className="font-medium text-teal-300 underline underline-offset-2">
              términos y condiciones
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </Link>{" "}
            y la{" "}
            <Link href="/privacidad" target="_blank" className="font-medium text-teal-300 underline underline-offset-2">
              política de privacidad
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </Link>
            .
          </span>
        </label>
        {fieldErrors.termsAccepted ? (
          <p id="termsAccepted-error" className="mt-1 text-sm text-red-400">
            {fieldErrors.termsAccepted}
          </p>
        ) : null}
      </div>
      {payOnline ? (
        <div className="rounded-lg border border-gray-700 p-4 text-left">
          <p className="font-semibold text-white">Pago con MODO</p>
          <p className="mt-1 text-sm text-gray-400">
            Vas a ver un QR (escritorio) o podés abrir la app de tu banco / MODO en el celular. Procesado con Decidir
            Plus (Payway).
          </p>
        </div>
      ) : null}
      <div role="alert" className="min-h-6">
        {errorCount > 0 ? (
          <p className="text-red-400">
            {errorCount === 1 ? "Revisá el campo marcado." : `Revisá los ${errorCount} campos marcados.`}
          </p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : null}
      </div>
      <button type="submit" disabled={status === "submitting"} className={buttonClass({ className: "w-full" })}>
        {payOnline
          ? status === "submitting"
            ? "Generando QR MODO..."
            : "Pagar con MODO"
          : status === "submitting"
            ? "Registrando..."
            : "Inscribirme"}
      </button>
      {payOnline ? (
        <p className="text-sm text-gray-400">
          El acceso al aula virtual lo asigna un administrador de ATDA después de acreditar el pago. Tenés 10 días para
          arrepentirte desde el{" "}
          <Link href="/arrepentimiento" className="text-teal-300 underline underline-offset-2">
            botón de arrepentimiento
          </Link>
          .
        </p>
      ) : free ? null : (
        <p className="text-sm text-gray-400">
          El pago online se suma más adelante. Con este formulario dejás tu inscripción y ATDA te escribe para
          confirmarla.
        </p>
      )}
    </form>
  );
}

function PriceSummary({ course }: { course: Course }) {
  switch (priceModeOf(course)) {
    case "free":
      return <p className="text-lg text-gray-300">Actividad no arancelada.</p>;
    case "members":
      return (
        <div className="text-gray-300">
          <p className="text-lg">
            Socios: <span className="font-bold text-white">{formatARS(course.memberPrice ?? 0)}</span> · No socios:{" "}
            <span className="font-bold text-white">{formatARS(course.nonMemberPrice ?? 0)}</span>
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Si sos socio/a activo/a, usá el email y DNI con los que te registraste y se aplica el precio de socios.
          </p>
        </div>
      );
    default:
      return (
        <p className="text-lg text-gray-300">
          Importe: <span className="font-bold text-white">{formatARS(course.price ?? 0)}</span>
        </p>
      );
  }
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactElement<{ "aria-describedby"?: string; "aria-invalid"?: boolean }>;
}) {
  const errorId = `${htmlFor}-error`;
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block font-medium text-gray-300">
        {label}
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
