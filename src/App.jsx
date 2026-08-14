import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './components/common/Toast/Toast';
import AdminRoutes from './routes/AdminRoutes';
import './styles/global.css';

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AdminRoutes />
    </ToastProvider>
  </BrowserRouter>
);

export default App;
