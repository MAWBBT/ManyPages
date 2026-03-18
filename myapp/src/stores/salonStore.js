import { autorun, makeAutoObservable, toJS } from 'mobx';

const STORAGE_KEY = 'manypages_salon_v2_mobx';

const seed = {
  employees: [
    {
      id: 'emp_1',
      name: 'Алина',
      email: 'alina@salon.local',
      password: '1234',
      serviceIds: ['srv_1', 'srv_2', 'srv_3'],
    },
  ],
  clients: [
    { id: 'cl_1', name: 'Иван Петров', phone: '+7 999 111-22-33' },
    { id: 'cl_2', name: 'Мария Смирнова', phone: '+7 999 222-33-44' },
    { id: 'cl_3', name: 'Денис Кузнецов', phone: '+7 999 333-44-55' },
  ],
  services: [
    { id: 'srv_1', title: 'Стрижка', price: 1200, minutes: 45 },
    { id: 'srv_2', title: 'Окрашивание', price: 3500, minutes: 120 },
    { id: 'srv_3', title: 'Укладка', price: 1500, minutes: 60 },
    { id: 'srv_4', title: 'Бритьё', price: 900, minutes: 30 },
  ],
  bookings: [],
  session: { employeeId: null },
};

function safeParse(json) {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

export class SalonStore {
  employees = [];
  clients = [];
  services = [];
  bookings = [];
  session = { employeeId: null };

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });

    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? safeParse(raw) : null;
    const initial = parsed && parsed.employees && parsed.clients && parsed.services ? parsed : seed;
    this.hydrate(initial);

    autorun(() => {
      const snapshot = {
        employees: toJS(this.employees),
        clients: toJS(this.clients),
        services: toJS(this.services),
        bookings: toJS(this.bookings),
        session: toJS(this.session),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });
  }

  get currentEmployee() {
    if (!this.session?.employeeId) return null;
    return this.employees.find((e) => e.id === this.session.employeeId) || null;
  }

  hydrate(data) {
    this.employees = data.employees || [];
    this.clients = data.clients || [];
    this.services = data.services || [];
    this.bookings = data.bookings || [];
    this.session = data.session || { employeeId: null };
  }

  logout() {
    this.session = { employeeId: null };
  }

  login({ email, password }) {
    const emp = this.employees.find(
      (e) => e.email.toLowerCase() === String(email).toLowerCase().trim()
    );
    if (!emp) return { ok: false, error: 'Сотрудник не найден' };
    if (emp.password !== password) return { ok: false, error: 'Неверный пароль' };
    this.session = { employeeId: emp.id };
    return { ok: true };
  }

  registerEmployee({ name, email, password, serviceIds }) {
    const normalizedEmail = String(email).toLowerCase().trim();
    if (!name?.trim()) return { ok: false, error: 'Введите имя' };
    if (!normalizedEmail) return { ok: false, error: 'Введите email' };
    if (!password) return { ok: false, error: 'Введите пароль' };
    if (!Array.isArray(serviceIds) || serviceIds.length === 0)
      return { ok: false, error: 'Выберите хотя бы одну услугу' };

    const exists = this.employees.some((e) => e.email.toLowerCase() === normalizedEmail);
    if (exists) return { ok: false, error: 'Сотрудник с таким email уже существует' };

    const emp = {
      id: uid('emp'),
      name: name.trim(),
      email: normalizedEmail,
      password,
      serviceIds,
    };

    this.employees = [emp, ...this.employees];
    this.session = { employeeId: emp.id };
    return { ok: true };
  }

  addBooking({ employeeId, clientId, serviceIds, datetime }) {
    if (!employeeId) return { ok: false, error: 'Нет мастера' };
    if (!clientId) return { ok: false, error: 'Выберите клиента' };
    if (!Array.isArray(serviceIds) || serviceIds.length === 0)
      return { ok: false, error: 'Выберите услуги' };
    if (!datetime) return { ok: false, error: 'Выберите время' };

    const booking = {
      id: uid('bk'),
      employeeId,
      clientId,
      serviceIds,
      datetime,
      createdAt: new Date().toISOString(),
    };

    this.bookings = [booking, ...this.bookings];
    return { ok: true, bookingId: booking.id };
  }

  removeBooking(bookingId) {
    this.bookings = this.bookings.filter((b) => b.id !== bookingId);
  }

  resetAll() {
    this.hydrate(seed);
  }
}

export const salonStore = new SalonStore();

