import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  FileText, 
  Users, 
  CreditCard,
  TrendingUp,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { apiService } from '../../services/api';
import { DashboardStats } from '../../types';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      console.log('📈 Dashboard: Starting to fetch stats...');
      try {
        console.log('📈 Dashboard: Calling apiService.getDashboardStats()');
        const response = await apiService.getDashboardStats();
        console.log('📈 Dashboard: Response received:', response);
        setStats(response.data);
        setUsingMockData(false);
        console.log('✅ Dashboard: Stats set successfully');
      } catch (error) {
        console.log('🔄 Dashboard: API unavailable, using mock data');
        
        // Set mock data for demo
        setStats({
          totalProviders: 45,
          pendingRequests: 12,
          generatedChecks: 8,
          totalAmount: 125750.50,
          recentRequests: [
            { id: 'CR-1001', provider: 'Provider 1', amount: 6000, status: 'Pending' },
            { id: 'CR-1002', provider: 'Provider 2', amount: 7000, status: 'Pending' },
            { id: 'CR-1003', provider: 'Provider 3', amount: 8000, status: 'Pending' }
          ],
          recentChecks: [
            { id: 'CHK-2001', provider: 'Provider 1', amount: 10000, status: 'Issued' },
            { id: 'CHK-2002', provider: 'Provider 2', amount: 12000, status: 'Issued' },
            { id: 'CHK-2003', provider: 'Provider 3', amount: 14000, status: 'Issued' }
          ]
        });
        setUsingMockData(true);
      } finally {
        setLoading(false);
        console.log('🏁 Dashboard: Fetch process completed');
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Providers',
      value: stats?.totalProviders || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+5 this month'
    },
    {
      title: 'Pending Requests',
      value: stats?.pendingRequests || 0,
      icon: FileText,
      color: 'bg-amber-500',
      change: '3 today'
    },
    {
      title: 'Generated Checks',
      value: stats?.generatedChecks || 0,
      icon: CreditCard,
      color: 'bg-emerald-500',
      change: '+2 today'
    },
    {
      title: 'Total Amount',
      value: `$${(stats && typeof stats.totalAmount === 'number' ? stats.totalAmount : 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-purple-500',
      change: '+12% this month'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Demo Mode Alert */}
      {usingMockData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Demo Mode Active
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>The external API is currently unavailable, so we're showing demo data to showcase the application's functionality.</p>
                <p className="mt-1">All features are working normally with sample data.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{card.change}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Requests</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {(stats?.recentRequests || [
              { id: 'CR-1001', provider: 'Provider 1', amount: 6000, status: 'Pending' },
              { id: 'CR-1002', provider: 'Provider 2', amount: 7000, status: 'Pending' },
              { id: 'CR-1003', provider: 'Provider 3', amount: 8000, status: 'Pending' }
            ]).map((request) => (
              <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                    <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{request.id}</p>
                    <p className="text-sm text-gray-500">{request.provider}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">${(typeof request.amount === 'number' ? request.amount : 0).toLocaleString()}</p>
                  <p className="text-sm text-amber-600">{request.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Checks</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {(stats?.recentChecks || [
              { id: 'CHK-2001', provider: 'Provider 1', amount: 10000, status: 'Issued' },
              { id: 'CHK-2002', provider: 'Provider 2', amount: 12000, status: 'Issued' },
              { id: 'CHK-2003', provider: 'Provider 3', amount: 14000, status: 'Issued' }
            ]).map((check) => (
              <div key={check.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{check.id}</p>
                    <p className="text-sm text-gray-500">{check.provider}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">${(typeof check.amount === 'number' ? check.amount : 0).toLocaleString()}</p>
                  <p className="text-sm text-emerald-600">{check.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group">
            <FileText className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-blue-600">New Check Request</span>
          </button>
          <button className="flex items-center space-x-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors group">
            <CreditCard className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-emerald-600">Generate Check</span>
          </button>
          <button className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group">
            <Users className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-purple-600">Add Provider</span>
          </button>
        </div>
      </div>

      {/* Status Information */}
      <div className="bg-gray-50 rounded-lg p-4 text-sm">
        <div className="flex items-center space-x-2 mb-2">
          {usingMockData ? (
            <>
              <CheckCircle className="w-4 h-4 text-blue-500" />
              <span className="font-medium text-gray-700">Demo Mode</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="font-medium text-gray-700">Live Data</span>
            </>
          )}
        </div>
        <p className="text-gray-600">
          {usingMockData 
            ? 'Application is running in demo mode with sample data. All functionality is available for testing.'
            : 'Connected to live API. Real-time data is being displayed.'
          }
        </p>
      </div>
    </div>
  );
};

export default Dashboard;