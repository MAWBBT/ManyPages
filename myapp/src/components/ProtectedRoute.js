import { Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreProvider';

function ProtectedRoute({ children }) {
  const store = useStore();
  if (!store.currentEmployee) return <Navigate to="/auth" replace />;
  return children;
}

export default observer(ProtectedRoute);

