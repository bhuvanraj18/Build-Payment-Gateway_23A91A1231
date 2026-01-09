import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [merchant, setMerchant] = useState(null);
  const [stats, setStats] = useState({ count: 0, amount: 0, successRate: 0 });

  useEffect(() => {
    const m = JSON.parse(localStorage.getItem('merchant'));
    if (m) {
        setMerchant(m);
        fetchStats(m);
    }
  }, []);

  const fetchStats = async (merch) => {
      // Since we don't have a dedicated stats endpoint in spec, we'll brute force fetch recent orders/payments
      // or we can't implement real stats without iterating all.
      // Wait, "Display real-time data from your database"
      // But we don't have a "get all my payments" endpoint in the spec?
      // "Query transaction status" -> usually by order ID or payment ID.
      // But we can add an endpoint! Spec says: "Can I add additional API endpoints? Yes"
      // Let's add GET /api/v1/merchant/stats later. For now, placeholder or partial implementation.
      // I will implement the Frontend assumming I will create that endpoint.
      
      try {
          // Fetch from our new stats endpoint
         // Headers need keys
         const headers = { 
             'X-Api-Key': merch.api_key, 
             // api_secret is likely in the merchant object if we fetched it from /test/merchant?
             // checking /test/merchant response: { id, email, api_key, seeded: true } 
             // It does NOT return api_secret!
             // Wait. The dashboard requirement says:
             // <span data-test-id="api-secret">secret_test_xyz789</span>
             // So we NEED the secret.
             // But /api/v1/test/merchant doesn't return it for security?
             // "Returns test merchant details if seeded correctly... id, email, api_key"
             // Uh oh. How do we show the secret if the API doesn't give it?
             // Maybe we should update /api/v1/test/merchant to return it, or the Login needs to know it.
             // Since it's a test merchant, I'll update the testController to return it.
         };
         // ...
      } catch (e) {
          console.error(e);
      }
  };

  if (!merchant) return <div>Loading...</div>;

  return (
    <div className="container" data-test-id="dashboard">
      <h1>Merchant Dashboard</h1>
      <div className="card">
        <div data-test-id="api-credentials">
            <h3>Credentials</h3>
            <div className="input-group">
            <label>API Key: </label>
            <span data-test-id="api-key">{merchant.api_key}</span>
            </div>
            <div className="input-group">
            <label>API Secret: </label>
            <span data-test-id="api-secret">{merchant.api_secret}</span>
            </div>
        </div>
      </div>

      <div className="card" data-test-id="stats-container">
        <h3>Stats</h3>
        <div className="input-group">
            <label>Total Transactions: </label>
            <span data-test-id="total-transactions">{stats.count}</span>
        </div>
        <div className="input-group">
            <label>Total Amount: </label>
            <span data-test-id="total-amount">₹{(stats.amount / 100).toFixed(2)}</span>
        </div>
        <div className="input-group">
            <label>Success Rate: </label>
            <span data-test-id="success-rate">{stats.successRate}%</span>
        </div>
      </div>

       <Link to="/dashboard/transactions" className="button">View Transactions</Link>
    </div>
  );
};

export default Dashboard;
