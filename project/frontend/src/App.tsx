import { Navigate, Route, Routes } from 'react-router-dom';
import { AdsList } from '@/pages/AdsList';
import { AdView } from '@/pages/AdView';
import { AdEdit } from '@/pages/AdEdit';

export function App() {
  return (
    <div style={{ minHeight: '100vh', background: '#fafafa' }}>
      <Routes>
        <Route path="/" element={<Navigate to="/ads" replace />} />
        <Route path="/ads" element={<AdsList />} />
        <Route path="/ads/:id" element={<AdView />} />
        <Route path="/ads/:id/edit" element={<AdEdit />} />
      </Routes>
    </div>
  );
}
