import { Link, useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreProvider';

function TopBar() {
  const store = useStore();
  const nav = useNavigate();

  return (
    <div className="topbar">
      <div className="topbar__inner">
        <div className="topbar__brand">
          <Link to={store.currentEmployee ? '/bookings' : '/auth'} className="link link--brand">
            ManyPages Salon
          </Link>
        </div>

        <div className="topbar__actions">
          {store.currentEmployee ? (
            <>
              <span className="badge">Мастер: {store.currentEmployee.name}</span>
              <Link className="btn btn--ghost" to="/new">
                Новая запись
              </Link>
              <Link className="btn btn--ghost" to="/bookings">
                Мои записи
              </Link>
              <button
                className="btn btn--ghost"
                onClick={() => {
                  store.logout();
                  nav('/auth');
                }}
              >
                Выйти
              </button>
            </>
          ) : (
            <Link className="btn btn--ghost" to="/auth">
              Вход
            </Link>
          )}

          <button
            className="btn btn--danger"
            onClick={() => {
              store.resetAll();
              nav('/auth');
            }}
            title="Сбросить демо-данные (localStorage)"
          >
            Сброс
          </button>
        </div>
      </div>
    </div>
  );
}

export default observer(TopBar);

