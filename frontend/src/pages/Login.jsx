import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    // Simplified Login: Just fetch the test merchant details if email matches
    if (email === 'test@example.com') {
         // In a real app we would POST /login. Here we fetch the seeded merchant credentials to store them locally.
         // But the instructions say:
         // "Login Credentials: Use these exact credentials to log into the dashboard: Email: test@example.com, Password: Any"
         // "The dashboard should display the merchant's API credentials after login."
         // So we just simulate login and fetch merchant details to get keys.
         
         // We might need to ask the backend for the test merchant details.
         // Endpoint: /api/v1/test/merchant (No auth needed)
         try {
             // In Docker, 'api' service is at port 8000. Start with localhost for browser access.
             const response = await axios.get('http://localhost:8000/api/v1/test/merchant');
             localStorage.setItem('merchant', JSON.stringify(response.data));
             navigate('/dashboard');
         } catch (err) {
             alert('Failed to login or fetch merchant details. Ensure backend is running.');
             console.error(err);
         }
    } else {
        alert('Invalid email. Use test@example.com');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="card" style={{ width: '400px' }}>
        <h2>Login</h2>
        <form data-test-id="login-form" onSubmit={handleLogin}>
          <input
            data-test-id="email-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            data-test-id="password-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button data-test-id="login-button" type="submit">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
