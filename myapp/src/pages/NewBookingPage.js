import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreProvider';

function formatNowPlus(hours) {
  const d = new Date(Date.now() + hours * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function NewBookingPage() {
  const store = useStore();
  const nav = useNavigate();

  const [clientId, setClientId] = useState(store.clients[0]?.id || '');
  const [serviceIds, setServiceIds] = useState([]);
  const [datetime, setDatetime] = useState(formatNowPlus(2));
  const [error, setError] = useState('');

  const availableServices = useMemo(() => {
    if (!store.currentEmployee) return [];
    const allowed = new Set(store.currentEmployee.serviceIds);
    return store.services.filter((s) => allowed.has(s.id));
  }, [store.currentEmployee, store.services]);

  const selectedServices = useMemo(() => {
    const byId = new Map(store.services.map((s) => [s.id, s]));
    return serviceIds.map((id) => byId.get(id)).filter(Boolean);
  }, [serviceIds, store.services]);

  const totals = useMemo(() => {
    const price = selectedServices.reduce((sum, s) => sum + (s?.price || 0), 0);
    const minutes = selectedServices.reduce((sum, s) => sum + (s?.minutes || 0), 0);
    return { price, minutes };
  }, [selectedServices]);

  function toggleService(id) {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res = store.addBooking({
      employeeId: store.currentEmployee?.id,
      clientId,
      serviceIds,
      datetime,
    });
    if (!res.ok) {
      setError(res.error || 'Ошибка');
      return;
    }
    nav('/bookings', { replace: true });
  }

  return (
    <div className="container">
      <div className="card card--wide">
        <div className="card__header">
          <h1 className="h1">Новая запись</h1>
          <p className="muted">
            Выберите клиента (select), услуги (чекбоксы) и время — запись сохранится в контекст
            мастера.
          </p>
        </div>

        <form onSubmit={onSubmit} className="form">
          <label className="field">
            <span className="field__label">Клиент</span>
            <select className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {store.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </label>

          <div className="field">
            <div className="field__label">Услуги мастера</div>
            {availableServices.length === 0 ? (
              <div className="alert">Для мастера не назначены услуги. Зарегистрируйтесь заново.</div>
            ) : (
              <div className="grid">
                {availableServices.map((s) => (
                  <label key={s.id} className="check">
                    <input
                      type="checkbox"
                      checked={serviceIds.includes(s.id)}
                      onChange={() => toggleService(s.id)}
                    />
                    <span>
                      {s.title} · {s.price}₽ · {s.minutes} мин
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <label className="field">
            <span className="field__label">Время записи</span>
            <input
              className="input"
              type="datetime-local"
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
            />
          </label>

          <div className="summary">
            <div>
              <div className="muted">Итого</div>
              <div className="h2">
                {totals.price}₽ · {totals.minutes} мин
              </div>
            </div>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <div className="row">
            <button className="btn btn--primary">Создать запись</button>
            <button className="btn btn--ghost" type="button" onClick={() => nav('/bookings')}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default observer(NewBookingPage);

