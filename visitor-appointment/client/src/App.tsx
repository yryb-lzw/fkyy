import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Appointment from './pages/Appointment';
import Credential from './pages/Credential';
import Approvals from './pages/admin/Approvals';
import Records from './pages/admin/Records';
import Statistics from './pages/admin/Statistics';
import Settings from './pages/admin/Settings';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/appointment" replace />} />
      <Route path="/appointment" element={<Appointment />} />
      <Route path="/credential/:id" element={<Credential />} />
      <Route path="/admin" element={<Layout />}>
        <Route index element={<Navigate to="/admin/approvals" replace />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="records" element={<Records />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
