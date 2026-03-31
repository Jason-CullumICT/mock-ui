// Verifies: FR-005 -- Header with app title and "Generate Test Data" button
import { Database } from 'lucide-react';
import { loadTestData } from '../../data/generateTestData';
import { useToast } from './Toast';

export default function Header() {
  const { showToast } = useToast();

  const handleGenerateData = () => {
    try {
      loadTestData();
      showToast('Test data generated successfully. Refresh the page to see changes.', 'success');
      // Force re-render by reloading — sessionStorage hooks will pick up new data
      window.location.reload();
    } catch {
      showToast('Failed to generate test data', 'error');
    }
  };

  return (
    <header className="h-14 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6">
      <h2 className="text-sm font-medium text-slate-400">
        Attribute-Based Access Control Demo
      </h2>
      <button
        onClick={handleGenerateData}
        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Database className="w-4 h-4" />
        Generate Test Data
      </button>
    </header>
  );
}
