import Login from './components/auth/Login';
import Layout from './layouts/Layout';
import { useAuth } from './contexts/AuthContext';
import './App.css';

const App = () => {
  const { user } = useAuth();
  return (
    <div className="app">
      {!user ? <Login /> : <Layout />}
    </div>
  );
};

export default App;