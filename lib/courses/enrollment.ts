import { courseCardCopy } from "@/lib/courses/copy";
import type { Course } from "@/lib/sanity/types";

type CourseSchedule = Pick<Course, "active" | "eventAt" | "eventWhen" | "shortDescription" | "description">;

const DATE_RE = /\b(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?\b/;
/** Requiere marcador de hora para no confundir el día del mes con un horario. */
const TIME_RE = /(?:a\s+las\s+(\d{1,2})(?::(\d{2}))?|(\d{1,2})(?::(\d{2}))?\s*(?:hs?\.?|horas))/i;

/** Interpreta un instante en zona horaria de Argentina (UTC−3, sin DST). */
function argentinaDate(year: number, month: number, day: number, hour = 23, minute = 59, second = 59, ms = 999) {
  const utc = Date.UTC(year, month - 1, day, hour + 3, minute, second, ms);
  const date = new Date(utc);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Intenta sacar fecha (y horario) de textos como "Miércoles 28/10 a las 18 hs". */
export function parseEventWhen(eventWhen?: string | null): Date | null {
  const text = eventWhen?.trim();
  if (!text) return null;

  const dateMatch = text.match(DATE_RE);
  if (!dateMatch) return null;

  const day = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  let year = dateMatch[3] ? Number(dateMatch[3]) : new Date().getFullYear();
  if (year < 100) year += 2000;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const afterDate = text.slice((dateMatch.index ?? 0) + dateMatch[0].length);
  const timeMatch = afterDate.match(TIME_RE);
  if (timeMatch) {
    const hour = Number(timeMatch[1] ?? timeMatch[3]);
    const minute = Number(timeMatch[2] ?? timeMatch[4] ?? 0);
    if (hour > 23 || minute > 59) return null;
    return argentinaDate(year, month, day, hour, minute, 0, 0);
  }

  // Sin horario: se cierra al final del día de la actividad.
  return argentinaDate(year, month, day);
}

export function resolveCourseEventAt(
  course: Pick<Course, "eventAt" | "eventWhen" | "shortDescription" | "description">,
): Date | null {
  const raw = course.eventAt?.trim();
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  // Misma fuente que la tarjeta: eventWhen o fecha embebida en las descripciones.
  return parseEventWhen(course.eventWhen) ?? parseEventWhen(courseCardCopy(course).when);
}

/** Activa y todavía no pasó la fecha/hora de realización. */
export function isEnrollmentOpen(course: CourseSchedule, now = new Date()): boolean {
  if (!course.active) return false;
  const eventAt = resolveCourseEventAt(course);
  if (!eventAt) return true;
  return now.getTime() < eventAt.getTime();
}

export function isCourseFinished(course: CourseSchedule, now = new Date()): boolean {
  return !isEnrollmentOpen(course, now);
}
