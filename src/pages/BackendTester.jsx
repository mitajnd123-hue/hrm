// 🔍 Backend API Tester Component
// Use this in your React app to test if Laravel backend is working

import { useState, useEffect } from 'react';
import { theme } from '../theme/theme';
import { ModernCard, ActionButton, Badge } from '../components/UIComponents';

export default function BackendTester() {
  const [apiStatus, setApiStatus] = useState({
    server: 'checking',
    database: 'checking',
    employees: 'checking',
    attendance: 'checking',
  });
  const [testResults, setTestResults] = useState([]);
  const [apiUrl, setApiUrl] = useState('http://localhost:8000/api');

  // Test API Server
  const testServer = async () => {
    try {
      const response = await fetch(`${apiUrl}/test`);
      if (response.ok) {
        setApiStatus(prev => ({ ...prev, server: 'success' }));
        addResult('✅ Server', 'Backend server is running', 'success');
        return true;
      }
    } catch (error) {
      setApiStatus(prev => ({ ...prev, server: 'error' }));
      addResult('❌ Server', `Error: ${error.message}`, 'error');
      return false;
    }
  };

  // Test Database Connection
  const testDatabase = async () => {
    try {
      const response = await fetch(`${apiUrl}/employees`);
      if (response.ok) {
        setApiStatus(prev => ({ ...prev, database: 'success' }));
        addResult('✅ Database', 'Database connection successful', 'success');
        return true;
      }
    } catch (error) {
      setApiStatus(prev => ({ ...prev, database: 'error' }));
      addResult('❌ Database', `Error: ${error.message}`, 'error');
      return false;
    }
  };

  // Test Employees API
  const testEmployees = async () => {
    try {
      const response = await fetch(`${apiUrl}/employees`);
      const data = await response.json();
      
      if (data.success) {
        setApiStatus(prev => ({ ...prev, employees: 'success' }));
        addResult('✅ Employees API', `Found ${data.data.length} employees`, 'success');
        return true;
      }
    } catch (error) {
      setApiStatus(prev => ({ ...prev, employees: 'error' }));
      addResult('❌ Employees API', `Error: ${error.message}`, 'error');
      return false;
    }
  };

  // Test Attendance API
  const testAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(`${apiUrl}/attendance/date/${today}`);
      const data = await response.json();
      
      if (data.success) {
        setApiStatus(prev => ({ ...prev, attendance: 'success' }));
        addResult('✅ Attendance API', `Found ${data.data.length} records`, 'success');
        return true;
      }
    } catch (error) {
      setApiStatus(prev => ({ ...prev, attendance: 'error' }));
      addResult('❌ Attendance API', `Error: ${error.message}`, 'error');
      return false;
    }
  };

  // Add test result
  const addResult = (title, message, status) => {
    setTestResults(prev => [
      { 
        title, 
        message, 
        status, 
        time: new Date().toLocaleTimeString() 
      },
      ...prev
    ].slice(0, 10)); // Keep last 10 results
  };

  // Run all tests
  const runAllTests = async () => {
    setTestResults([]);
    setApiStatus({
      server: 'checking',
      database: 'checking',
      employees: 'checking',
      attendance: 'checking',
    });

    addResult('🚀 Testing', 'Starting backend tests...', 'info');
    
    await testServer();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testDatabase();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testEmployees();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testAttendance();
    
    addResult('✅ Complete', 'All tests finished!', 'info');
  };

  // Auto-run on mount
  useEffect(() => {
    runAllTests();
  }, []);

  const getStatusBadge = (status) => {
    if (status === 'success') return <Badge variant="success">Working ✅</Badge>;
    if (status === 'error') return <Badge variant="danger">Error ❌</Badge>;
    return <Badge variant="secondary">Checking...</Badge>;
  };

  return (
    <div style={{ padding: theme.spacing['3xl'], background: theme.colors.background.main, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: theme.spacing['2xl'] }}>
        <h1 style={{
          margin: 0,
          marginBottom: theme.spacing.sm,
          fontSize: theme.typography.fontSize['3xl'],
          fontWeight: theme.typography.fontWeight.bold,
          color: theme.colors.text.primary
        }}>
          🔍 Backend API Tester
        </h1>
        <p style={{ color: theme.colors.text.secondary, margin: 0 }}>
          Check if your Laravel backend is working properly
        </p>
      </div>

      {/* API URL Input */}
      <ModernCard style={{ marginBottom: theme.spacing.xl }}>
        <label style={{
          display: 'block',
          marginBottom: theme.spacing.sm,
          fontSize: theme.typography.fontSize.sm,
          fontWeight: theme.typography.fontWeight.medium,
          color: theme.colors.text.primary
        }}>
          Backend API URL:
        </label>
        <div style={{ display: 'flex', gap: theme.spacing.md }}>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            style={{
              flex: 1,
              padding: `${theme.spacing.md} ${theme.spacing.lg}`,
              border: `2px solid ${theme.colors.border}`,
              borderRadius: theme.radius.md,
              fontSize: theme.typography.fontSize.sm
            }}
            placeholder="http://localhost:8000/api"
          />
          <ActionButton variant="primary" icon="🔄" onClick={runAllTests}>
            Test Again
          </ActionButton>
        </div>
      </ModernCard>

      {/* Status Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: theme.spacing.xl,
        marginBottom: theme.spacing['2xl']
      }}>
        <ModernCard>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>🖥️</div>
            <h3 style={{
              margin: 0,
              marginBottom: theme.spacing.sm,
              fontSize: theme.typography.fontSize.md,
              color: theme.colors.text.primary
            }}>
              Server
            </h3>
            {getStatusBadge(apiStatus.server)}
          </div>
        </ModernCard>

        <ModernCard>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>🗄️</div>
            <h3 style={{
              margin: 0,
              marginBottom: theme.spacing.sm,
              fontSize: theme.typography.fontSize.md,
              color: theme.colors.text.primary
            }}>
              Database
            </h3>
            {getStatusBadge(apiStatus.database)}
          </div>
        </ModernCard>

        <ModernCard>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>👥</div>
            <h3 style={{
              margin: 0,
              marginBottom: theme.spacing.sm,
              fontSize: theme.typography.fontSize.md,
              color: theme.colors.text.primary
            }}>
              Employees API
            </h3>
            {getStatusBadge(apiStatus.employees)}
          </div>
        </ModernCard>

        <ModernCard>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>📋</div>
            <h3 style={{
              margin: 0,
              marginBottom: theme.spacing.sm,
              fontSize: theme.typography.fontSize.md,
              color: theme.colors.text.primary
            }}>
              Attendance API
            </h3>
            {getStatusBadge(apiStatus.attendance)}
          </div>
        </ModernCard>
      </div>

      {/* Test Results */}
      <ModernCard>
        <h3 style={{
          margin: 0,
          marginBottom: theme.spacing.lg,
          fontSize: theme.typography.fontSize.xl,
          fontWeight: theme.typography.fontWeight.bold,
          color: theme.colors.text.primary
        }}>
          📊 Test Results
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          {testResults.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: theme.spacing.xl,
              color: theme.colors.text.secondary
            }}>
              No test results yet. Click "Test Again" to start testing.
            </div>
          ) : (
            testResults.map((result, index) => (
              <div
                key={index}
                style={{
                  padding: theme.spacing.lg,
                  background: result.status === 'success' 
                    ? theme.colors.success.light 
                    : result.status === 'error'
                    ? theme.colors.danger.light
                    : theme.colors.info.light,
                  borderRadius: theme.radius.md,
                  border: `2px solid ${
                    result.status === 'success' 
                      ? theme.colors.success.main 
                      : result.status === 'error'
                      ? theme.colors.danger.main
                      : theme.colors.info.main
                  }`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{
                    fontWeight: theme.typography.fontWeight.semibold,
                    color: theme.colors.text.primary,
                    marginBottom: theme.spacing.xs
                  }}>
                    {result.title}
                  </div>
                  <div style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.text.secondary
                  }}>
                    {result.message}
                  </div>
                </div>
                <div style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: theme.colors.text.secondary
                }}>
                  {result.time}
                </div>
              </div>
            ))
          )}
        </div>
      </ModernCard>

      {/* Instructions */}
      <ModernCard style={{ marginTop: theme.spacing.xl }}>
        <h3 style={{
          margin: 0,
          marginBottom: theme.spacing.lg,
          fontSize: theme.typography.fontSize.xl,
          fontWeight: theme.typography.fontWeight.bold,
          color: theme.colors.text.primary
        }}>
          📖 How to Use
        </h3>
        
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing.md,
          color: theme.colors.text.secondary,
          fontSize: theme.typography.fontSize.sm
        }}>
          <div>
            <strong>Step 1:</strong> Make sure Laravel backend is running:
            <code style={{
              display: 'block',
              marginTop: theme.spacing.xs,
              padding: theme.spacing.sm,
              background: theme.colors.background.main,
              borderRadius: theme.radius.sm,
              fontFamily: 'monospace'
            }}>
              php artisan serve
            </code>
          </div>
          
          <div>
            <strong>Step 2:</strong> Check if backend URL is correct (default: http://localhost:8000/api)
          </div>
          
          <div>
            <strong>Step 3:</strong> Click "Test Again" button to run all tests
          </div>
          
          <div>
            <strong>Step 4:</strong> Check results - all should be green ✅
          </div>
          
          <div style={{
            marginTop: theme.spacing.md,
            padding: theme.spacing.md,
            background: theme.colors.warning.light,
            borderRadius: theme.radius.md,
            border: `2px solid ${theme.colors.warning.main}`
          }}>
            <strong>⚠️ Common Issues:</strong>
            <ul style={{ margin: `${theme.spacing.sm} 0 0 0`, paddingLeft: theme.spacing.lg }}>
              <li>If server test fails: Laravel not running</li>
              <li>If database test fails: MySQL not running or wrong credentials</li>
              <li>If API tests fail: Routes not defined in routes/api.php</li>
              <li>If CORS error: Update config/cors.php in Laravel</li>
            </ul>
          </div>
        </div>
      </ModernCard>
    </div>
  );
}

/* 
 * HOW TO USE THIS TESTER:
 * 
 * 1. Add this file to your React project:
 *    src/pages/BackendTester.jsx
 * 
 * 2. Add route in App.jsx:
 *    <Route path="/backend-test" element={<BackendTester />} />
 * 
 * 3. Navigate to:
 *    http://localhost:3000/backend-test
 * 
 * 4. Check if all tests pass!
 */
