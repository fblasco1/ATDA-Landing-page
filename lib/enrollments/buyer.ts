export type BuyerFields = {
  name: string;
  email: string;
  dni: string;
  phone: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** DNI argentino: solo dígitos, 7 u 8. */
export function dniError(value: string) {
  if (!/^\d{7,8}$/.test(value.trim())) {
    return "El DNI tiene que ser un número de 7 u 8 dígitos.";
  }
  return null;
}

/**
 * Teléfono: solo números. Se permiten +, espacios, paréntesis y guiones para escribirlo,
 * pero el valor guardado queda en dígitos (con + si lo tenía).
 */
export function normalizePhone(value: string) {
  const compact = value.trim().replace(/[\s().-]/g, "");
  if (!/^\+?\d{8,15}$/.test(compact)) return null;
  return compact;
}

export function phoneError(value: string) {
  if (!normalizePhone(value)) {
    return "El teléfono tiene que ser un número, sin letras.";
  }
  return null;
}

export function buyerFieldErrors(input: {
  name?: string;
  email?: string;
  dni?: string;
  phone?: string;
}): Partial<Record<keyof BuyerFields, string>> {
  const errors: Partial<Record<keyof BuyerFields, string>> = {};
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";
  const dni = input.dni?.trim() ?? "";
  const rawPhone = input.phone?.trim() ?? "";

  if (name.length < 2) errors.name = "Ingresá tu nombre y apellido.";
  if (!email) errors.email = "Ingresá tu email.";
  else if (!EMAIL.test(email)) errors.email = "Email inválido.";
  if (!dni) errors.dni = "Ingresá tu DNI.";
  else {
    const dniMessage = dniError(dni);
    if (dniMessage) errors.dni = dniMessage;
  }
  if (!rawPhone) errors.phone = "Ingresá tu teléfono.";
  else {
    const phoneMessage = phoneError(rawPhone);
    if (phoneMessage) errors.phone = phoneMessage;
  }
  return errors;
}

export function parseBuyer(input: {
  name?: string;
  email?: string;
  dni?: string;
  phone?: string;
}): { ok: true; buyer: BuyerFields } | { ok: false; error: string } {
  const errors = buyerFieldErrors(input);
  const first = (["name", "email", "dni", "phone"] as const).find((key) => errors[key]);
  if (first) return { ok: false, error: errors[first] ?? "Completá todos los datos." };

  const name = input.name!.trim();
  const email = input.email!.trim().toLowerCase();
  const dni = input.dni!.trim();
  const phone = normalizePhone(input.phone ?? "")!;
  return { ok: true, buyer: { name, email, dni, phone } };
}
