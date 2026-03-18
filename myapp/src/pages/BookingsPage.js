import { Link } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreProvider';

function formatDT(value) {
  if (!value) return '';
  // value from datetime-local is "YYYY-MM-DDTHH:mm"
  return value.replace('T', ' ');
}

function BookingsPage() {
  const store = useStore();

  const byIdClient = new Map(store.clients.map((c) => [c.id, c]));
  const byIdService = new Map(store.services.map((s) => [s.id, s]));

  const bookings = store.bookings
    .filter((b) => b.employeeId === store.currentEmployee?.id)
    .sort((a, b) => String(a.datetime).localeCompare(String(b.datetime)));

  return (
    <div className="container">
      <div className="card card--wide">
        <div className="card__header card__header--row">
          <div>
            <h1 className="h1">Мои записи</h1>
            <p className="muted">Все записи мастера отображаются карточками. Запись можно отменить.</p>
          </div>
          <div className="row">
            <Link to="/new" className="btn btn--primary">
              Создать новую запись
            </Link>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="empty">
            <div className="h2">Пока нет записей</div>
            <div className="muted">Нажмите “Создать новую запись”, чтобы добавить первую.</div>
          </div>
        ) : (
          <div className="cards">
            {bookings.map((b) => {
              const client = byIdClient.get(b.clientId);
              const services = b.serviceIds.map((id) => byIdService.get(id)).filter(Boolean);
              const totalPrice = services.reduce((sum, s) => sum + (s?.price || 0), 0);
              const totalMinutes = services.reduce((sum, s) => sum + (s?.minutes || 0), 0);

              return (
                <div className="booking" key={b.id}>
                  <div className="booking__main">
                    <div className="booking__title">{formatDT(b.datetime)}</div>
                    <div className="booking__meta">
                      <div>
                        <span className="muted">Клиент: </span>
                        <b>{client?.name || '—'}</b> <span className="muted">{client?.phone || ''}</span>
                      </div>
                      <div className="muted">
                        Услуги: {services.map((s) => s.title).join(', ') || '—'}
                      </div>
                      <div className="muted">
                        Сумма: <b>{totalPrice}₽</b> · Длительность: <b>{totalMinutes} мин</b>
                      </div>
                    </div>
                  </div>

                  <div className="booking__actions">
                    <button className="btn btn--danger" onClick={() => store.removeBooking(b.id)}>
                      Отменить
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default observer(BookingsPage);

