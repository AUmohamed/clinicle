import dbConnect from './mongodb.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { toUtc } from './availability.js';
import {
  todayInClinic,
  formatTime,
  addDays,
  startOfWeek,
  startOfMonth,
  startOfNextMonth,
} from './time.js';

export const RANGES = ['today', 'week', 'month'];
export const FORMATS = ['csv', 'xlsx'];

/**
 * Half-open [start, end) date strings for a range, in clinic time.
 *
 * Everything is computed from todayInClinic() and the string helpers in
 * lib/time.js, never from `new Date(y, m, d)` — the server's own timezone is
 * correct on a laptop in Algiers and wrong the moment it deploys anywhere
 * else. toUtc() then converts the boundaries to the UTC instants stored in
 * Mongo.
 */
export function rangeBounds(range, today = todayInClinic()) {
  if (range === 'week') {
    const start = startOfWeek(today);
    return { start, end: addDays(start, 7) };
  }
  if (range === 'month') {
    return { start: startOfMonth(today), end: startOfNextMonth(today) };
  }
  return { start: today, end: addDays(today, 1) };
}

/**
 * Every appointment for one clinic in one range, oldest first.
 *
 * clinicId comes from the session, never from the request — this is a
 * tenant-scoped read like any other, and the export is not an exception to
 * that. Doctor names are resolved from a map of this clinic's doctors rather
 * than a populate(), so a doctorId that somehow pointed elsewhere would
 * render blank instead of leaking another tenant's doctor name.
 */
export async function getAppointmentsForExport(clinicId, range) {
  await dbConnect();

  const { start, end } = rangeBounds(range);
  const startUtc = toUtc(start, '00:00');
  const endUtc = toUtc(end, '00:00');

  const [appointments, doctors] = await Promise.all([
    Appointment.find({
      clinicId,
      startTime: { $gte: startUtc, $lt: endUtc },
    })
      .sort({ startTime: 1 })
      .lean(),
    Doctor.find({ clinicId }).select('name').lean(),
  ]);

  const nameById = new Map(doctors.map((d) => [String(d._id), d.name]));

  return appointments.map((appointment) => ({
    patientName: appointment.patientName ?? '',
    patientPhone: appointment.patientPhone ?? '',
    doctorName: nameById.get(String(appointment.doctorId)) ?? '',
    // The stored instant is UTC; both of these are the clinic's local reading
    // of it, so a 23:30 Algiers appointment never exports as the day before.
    date: todayInClinic(appointment.startTime),
    time: formatTime(appointment.startTime),
    status: appointment.status,
  }));
}

/** Header row plus rows, already localised — the formatters stay dumb. */
export function toTable(rows, t, statusLabels) {
  return {
    header: [
      t.columns.patient,
      t.columns.phone,
      t.columns.doctor,
      t.columns.date,
      t.columns.time,
      t.columns.status,
    ],
    body: rows.map((row) => [
      row.patientName,
      row.patientPhone,
      row.doctorName,
      row.date,
      row.time,
      statusLabels[row.status] ?? row.status,
    ]),
  };
}

// Patient names arrive from anonymous public bookings, and this file is opened
// in Excel by a receptionist. A cell beginning with = @ or a control character
// is executed as a formula there, so it is prefixed with an apostrophe and
// read as text instead. Signs followed by digits are left alone — +213… is a
// phone number, not an expression.
function neutralise(value) {
  if (/^[=@\t\r]/.test(value)) return `'${value}`;
  if (/^[+-]/.test(value) && !/^[+-][\d\s().-]*$/.test(value)) return `'${value}`;
  return value;
}

function csvCell(value) {
  const text = neutralise(String(value ?? ''));
  // Quote anything that would otherwise break the row apart, and double any
  // quote already inside it. Leading/trailing spaces are quoted too, since
  // some readers strip them.
  if (/[",\r\n]/.test(text) || text !== text.trim()) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildCsv({ header, body }) {
  const lines = [header, ...body].map((row) => row.map(csvCell).join(','));
  // CRLF is what Excel expects. The BOM is not optional: without it Excel
  // reads the file as the local ANSI codepage and mangles every accented
  // French and Arabic name — which is most of them.
  return `﻿${lines.join('\r\n')}\r\n`;
}

// Patient Name and Doctor hold full names; the rest are short and fixed.
const COLUMN_WIDTHS = [26, 18, 24, 14, 10, 14];

export async function buildXlsx({ header, body }, sheetName) {
  // Imported here rather than at module scope so the CSV path — and anything
  // else that imports this file — does not pay for loading exceljs.
  const ExcelJS = (await import('exceljs')).default;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);

  sheet.columns = header.map((title, index) => ({
    header: title,
    width: COLUMN_WIDTHS[index],
  }));

  // addRows, not addRow in a loop: exceljs writes values as text, so a
  // formula-looking name is inert here and needs no apostrophe.
  sheet.addRows(body);

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.alignment = { vertical: 'middle' };
  headerRow.height = 20;
  // Keeps the header visible when a receptionist scrolls a month of rows.
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  return workbook.xlsx.writeBuffer();
}

export function exportFilename(range, format, today = todayInClinic()) {
  return `appointments-${range}-${today}.${format}`;
}
