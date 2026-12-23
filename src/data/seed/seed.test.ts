import { addDays } from 'date-fns';
import { describe, expect, it } from 'vitest';
import { DEMO_PHONE_PREFIX, isValidEgyptianMobile } from '@/lib/phone';
import { findConflicts } from '@/lib/scheduling/conflicts';
import { buildAppointments } from './appointments';
import { doctors } from './doctors';
import { patients } from './patients';
import { services } from './services';

describe('seed data', () => {
  // 21 consecutive anchor days cover every weekday and the Friday / DST edges.
  const anchors = Array.from({ length: 21 }, (_, i) => addDays(new Date(2026, 2, 20), i * 11));

  it.each(anchors.map((d) => [d.toDateString(), d] as const))(
    'has valid, conflict-free appointments anchored on %s',
    (_label, anchor) => {
      const appointments = buildAppointments(anchor);
      expect(appointments.length).toBeGreaterThanOrEqual(90);

      for (const appointment of appointments) {
        const doctor = doctors.find((d) => d.id === appointment.doctorId)!;
        const service = services.find((s) => s.id === appointment.serviceId)!;
        expect(patients.some((p) => p.id === appointment.patientId)).toBe(true);
        expect(service.specialtyKey).toBe(doctor.specialtyKey);
        expect(
          findConflicts(
            {
              doctorId: doctor.id,
              patientId: appointment.patientId,
              start: new Date(appointment.start),
              durationMin: appointment.durationMin,
              ignoreId: appointment.id,
            },
            appointments,
            doctor,
          ),
        ).toEqual([]);
      }
    },
  );

  it('always has appointments on the anchor day itself', () => {
    const anchor = new Date(2026, 10, 20, 15, 0);
    const today = buildAppointments(anchor).filter(
      (a) => new Date(a.start).toDateString() === anchor.toDateString(),
    );
    expect(today).toHaveLength(8);
  });
});

describe('seed no-shows', () => {
  const anchors = Array.from({ length: 21 }, (_, i) => addDays(new Date(2026, 2, 20), i * 11));

  it.each(anchors.map((d) => [d.toDateString(), d] as const))(
    'has a few past no-shows (never today or later) anchored on %s',
    (_label, anchor) => {
      const appointments = buildAppointments(anchor);
      const noShows = appointments.filter((a) => a.status === 'no_show');
      expect(noShows.length).toBeGreaterThanOrEqual(3);
      const startOfToday = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
      for (const a of noShows)
        expect(new Date(a.start).getTime()).toBeLessThan(startOfToday.getTime());
    },
  );
});

describe('seed phone numbers', () => {
  it('belong to nobody (no mobile code in use), are all different, and pass the form when a demo patient is edited', () => {
    const phones = patients.map((p) => p.phone);
    expect(phones).toHaveLength(30);
    expect(new Set(phones).size).toBe(30);
    for (const phone of phones) {
      expect(phone).toMatch(/^014\d{8}$/);
      expect(phone.startsWith(DEMO_PHONE_PREFIX)).toBe(true);
      expect(isValidEgyptianMobile(phone)).toBe(true);
    }
  });
});
