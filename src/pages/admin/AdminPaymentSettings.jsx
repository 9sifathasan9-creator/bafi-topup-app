import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Send, ArrowLeft } from 'lucide-react';
import Card from '../../components/ui/Card';

const AdminPaymentSettings = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6"><button onClick={() => navigate(-1)} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"><ArrowLeft className="w-5 h-5" /></button><h1 className="text-2xl font-bold text-white">Add Money & Withdraw Settings</h1></div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="gaming" padding="lg" clickable onClick={() => navigate('/admin/payment-settings/add')} className="text-center hover:-translate-y-1 transition cursor-pointer">
          <PlusCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Add Money Settings</h2>
          <p className="text-sm text-gray-400">Configure sender numbers and payment methods for deposits.</p>
        </Card>

        <Card variant="gaming" padding="lg" clickable onClick={() => navigate('/admin/payment-settings/withdraw')} className="text-center hover:-translate-y-1 transition cursor-pointer">
          <Send className="w-12 h-12 text-orange-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Withdraw Settings</h2>
          <p className="text-sm text-gray-400">Configure allowed payment methods for user withdrawals.</p>
        </Card>
      </div>
    </div>
  );
};
export default AdminPaymentSettings;
