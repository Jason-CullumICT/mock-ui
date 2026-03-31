// Verifies: FR-005 -- React Router setup with all routes per routing contract
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import DoorsPage from './pages/DoorsPage';
import ControllersPage from './pages/ControllersPage';
import PoliciesPage from './pages/PoliciesPage';
import TestAccessPage from './pages/TestAccessPage';
import AccessMatrixPage from './pages/AccessMatrixPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/users/*" element={<UsersPage />} />
        <Route path="/doors/*" element={<DoorsPage />} />
        <Route path="/controllers" element={<ControllersPage />} />
        <Route path="/policies" element={<PoliciesPage />} />
        <Route path="/test-access" element={<TestAccessPage />} />
        <Route path="/access-matrix" element={<AccessMatrixPage />} />
      </Route>
    </Routes>
  );
}
