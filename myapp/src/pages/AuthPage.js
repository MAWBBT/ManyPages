import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreProvider';

function AuthPage() {
  const store = useStore();
  const nav = useNavigate();

  const [mode, setMode] = useState('login'); // login | register
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serviceIds, setServiceIds] = useState([]);

  const services = store.services;

  const canSubmit = useMemo(() => {
    if (mode === 'login') return email.trim() && password;
    return name.trim() && email.trim() && password && serviceIds.length > 0;
  }, [email, mode, name, password, serviceIds.length]);

  // redirect (без setState в render)
  if (store.currentEmployee) nav('/bookings', { replace: true });

  function toggleService(id) {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res =
      mode === 'login'
        ? store.login({ email, password })
        : store.registerEmployee({ name, email, password, serviceIds });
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
          <h1 className="h1">Салон: вход сотрудника</h1>
          <p className="muted">
            Вариант 2: сотрудник/мастер входит и управляет своими записями клиентов.
          </p>
        </div>

        <div className="segmented">
          <button
            className={`segmented__btn ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            type="button"
          >
            Вход
          </button>
          <button
            className={`segmented__btn ${mode === 'register' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            type="button"
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={onSubmit} className="form">
          {mode === 'register' && (
            <label className="field">
              <span className="field__label">Имя мастера</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Ольга"
              />
            </label>
          )}

          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@salon.local"
            />
          </label>

          <label className="field">
            <span className="field__label">Пароль</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••"
            />
          </label>

          {mode === 'register' && (
            <div className="field">
              <div className="field__label">Услуги мастера (чекбоксы)</div>
              <div className="grid">
                {services.map((s) => (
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
            </div>
          )}

          {error && <div className="alert alert--error">{error}</div>}

          <div className="row">
            <button className="btn btn--primary" disabled={!canSubmit}>
              {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>
            <div className="hint">
              Демо-логин: <code>alina@salon.local</code> / <code>1234</code>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default observer(AuthPage);

