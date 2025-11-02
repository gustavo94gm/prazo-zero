import Dashboard from './pages/dashboard';
import { Toaster } from 'sonner';

export default function TeamApp() {
  return (
    <div className='p-5'>
      <Toaster richColors />
      <Dashboard />
    </div>
  );
}
