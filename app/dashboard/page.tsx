import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getUserById, getOracleProfileByUserId, getUserActionLogs, logAction } from '@/lib/users';
import { decryptPassword } from '@/lib/encryption';
import { handleLogout } from '@/app/actions/auth';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  // Log page access
  logAction(session.user.id, 'PAGE_VIEW', 'Accessed dashboard page');

  const user = getUserById(session.user.id);
  const oracleProfile = getOracleProfileByUserId(session.user.id);
  const actionLogs = getUserActionLogs(session.user.id, 20);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center">
              <span className="text-gray-700 mr-4">Welcome, {user?.username}</span>
              <form action={handleLogout}>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* User Information */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">User Information</h2>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Username</dt>
                <dd className="mt-1 text-sm text-gray-900">{user?.username}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">User ID</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">{user?.id}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Created</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {user?.created_at ? new Date(user.created_at).toLocaleString() : 'N/A'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Oracle Profile */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Oracle Database Profile</h2>
            {oracleProfile ? (
              <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Oracle Username</dt>
                  <dd className="mt-1 text-sm text-gray-900">{oracleProfile.oracle_username}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Oracle Password</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                      {decryptPassword(oracleProfile.oracle_password)}
                    </span>
                  </dd>
                </div>
                {oracleProfile.oracle_host && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Oracle Host</dt>
                    <dd className="mt-1 text-sm text-gray-900">{oracleProfile.oracle_host}</dd>
                  </div>
                )}
                {oracleProfile.oracle_port && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Oracle Port</dt>
                    <dd className="mt-1 text-sm text-gray-900">{oracleProfile.oracle_port}</dd>
                  </div>
                )}
                {oracleProfile.oracle_sid && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Oracle SID</dt>
                    <dd className="mt-1 text-sm text-gray-900">{oracleProfile.oracle_sid}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-sm text-gray-500">No Oracle profile configured</p>
            )}
          </div>

          {/* Action Logs */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {actionLogs.length > 0 ? (
                    actionLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {log.action}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {log.details || '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                        No activity logs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
