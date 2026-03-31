// Verifies: FR-007 -- Users page routing between list and profile
import { Routes, Route } from 'react-router-dom';
import UserList from '../components/users/UserList';
import UserProfile from '../components/users/UserProfile';

export default function UsersPage() {
  return (
    <Routes>
      <Route index element={<UserList />} />
      <Route path=":id" element={<UserProfile />} />
    </Routes>
  );
}
