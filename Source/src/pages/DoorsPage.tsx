// Verifies: FR-008 -- Doors page routing
import { Routes, Route } from 'react-router-dom';
import DoorList from '../components/doors/DoorList';
import DoorProfile from '../components/doors/DoorProfile';

export default function DoorsPage() {
  return (
    <Routes>
      <Route index element={<DoorList />} />
      <Route path=":id" element={<DoorProfile />} />
    </Routes>
  );
}
