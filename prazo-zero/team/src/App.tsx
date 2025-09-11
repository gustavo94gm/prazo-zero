import Dashboard from './pages/dashboard';
import { Toaster } from 'sonner';

export default function TeamApp() {
  return (
    <div className='team-app'>
      <Toaster />
      <Dashboard />
    </div>
  );
}
