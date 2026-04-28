/**
 * Automated Test Script for IPC Debugger
 * Run with: node tests/automated-test.js
 */

const http = require('http');
const https = require('https');

// Test configuration
const BACKEND_URL = 'http://localhost:8000';
const FRONTEND_URL = 'http://localhost:3000';
const WS_URL = 'ws://localhost:8000/ws/simulation';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Test results
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function pass(testName) {
  totalTests++;
  passedTests++;
  log(`✓ ${testName}`, colors.green);
}

function fail(testName, error) {
  totalTests++;
  failedTests++;
  log(`✗ ${testName}`, colors.red);
  if (error) {
    log(`  Error: ${error}`, colors.red);
  }
}

function section(title) {
  log(`\n${'='.repeat(60)}`, colors.cyan);
  log(title, colors.cyan);
  log('='.repeat(60), colors.cyan);
}

// HTTP request helper
function httpRequest(url, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// WebSocket test helper
function testWebSocket() {
  return new Promise((resolve, reject) => {
    try {
      const WebSocket = require('ws');
      const ws = new WebSocket(WS_URL);
      
      const timeout = setTimeout(() => {
        ws.close();
        reject(new Error('WebSocket connection timeout'));
      }, 5000);

      ws.on('open', () => {
        clearTimeout(timeout);
        ws.close();
        resolve(true);
      });

      ws.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Test functions
async function testBackendHealth() {
  section('Backend Health Tests');
  
  try {
    const response = await httpRequest(`${BACKEND_URL}/health`);
    if (response.status === 200 && response.data.status === 'ok') {
      pass('Backend health endpoint responds');
    } else {
      fail('Backend health endpoint responds', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('Backend health endpoint responds', error.message);
  }
}

async function testBackendAPI() {
  section('Backend API Tests');
  
  // Test GET /api/graph
  try {
    const response = await httpRequest(`${BACKEND_URL}/api/graph`);
    if (response.status === 200) {
      pass('GET /api/graph endpoint');
    } else {
      fail('GET /api/graph endpoint', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('GET /api/graph endpoint', error.message);
  }

  // Test POST /api/graph
  try {
    const testGraph = {
      nodes: [],
      connections: [],
      messages: [],
    };
    const response = await httpRequest(`${BACKEND_URL}/api/graph`, 'POST', testGraph);
    if (response.status === 200 && response.data.status === 'ok') {
      pass('POST /api/graph endpoint');
    } else {
      fail('POST /api/graph endpoint', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('POST /api/graph endpoint', error.message);
  }

  // Test simulation endpoints
  const simulationEndpoints = [
    { path: '/api/simulation/start', name: 'Start simulation' },
    { path: '/api/simulation/pause', name: 'Pause simulation' },
    { path: '/api/simulation/resume', name: 'Resume simulation' },
    { path: '/api/simulation/stop', name: 'Stop simulation' },
  ];

  for (const endpoint of simulationEndpoints) {
    try {
      const response = await httpRequest(`${BACKEND_URL}${endpoint.path}`, 'POST');
      if (response.status === 200) {
        pass(endpoint.name);
      } else {
        fail(endpoint.name, `Status: ${response.status}`);
      }
    } catch (error) {
      fail(endpoint.name, error.message);
    }
  }

  // Test GET /api/simulation/state
  try {
    const response = await httpRequest(`${BACKEND_URL}/api/simulation/state`);
    if (response.status === 200) {
      pass('GET /api/simulation/state endpoint');
    } else {
      fail('GET /api/simulation/state endpoint', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('GET /api/simulation/state endpoint', error.message);
  }
}

async function testWebSocketConnection() {
  section('WebSocket Connection Tests');
  
  try {
    await testWebSocket();
    pass('WebSocket connection establishes');
  } catch (error) {
    fail('WebSocket connection establishes', error.message);
  }
}

async function testFrontendServer() {
  section('Frontend Server Tests');
  
  try {
    const response = await httpRequest(FRONTEND_URL);
    if (response.status === 200) {
      pass('Frontend server responds');
    } else {
      fail('Frontend server responds', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('Frontend server responds', error.message);
  }
}

async function testGraphValidation() {
  section('Graph Validation Tests');
  
  try {
    const testGraph = {
      nodes: [
        {
          id: 'test-1',
          type: 'process',
          name: 'Test Process',
          pid: 1234,
          x: 100,
          y: 100,
          color: 'from-blue-600 to-blue-800',
        },
      ],
      connections: [],
      messages: [],
    };
    
    const response = await httpRequest(
      `${BACKEND_URL}/api/graph/validate`,
      'POST',
      testGraph
    );
    
    if (response.status === 200 && response.data.hasOwnProperty('valid')) {
      pass('Graph validation endpoint');
    } else {
      fail('Graph validation endpoint', `Status: ${response.status}`);
    }
  } catch (error) {
    fail('Graph validation endpoint', error.message);
  }
}

// Main test runner
async function runTests() {
  log('\n' + '='.repeat(60), colors.blue);
  log('IPC DEBUGGER - AUTOMATED TEST SUITE', colors.blue);
  log('='.repeat(60) + '\n', colors.blue);
  
  log(`Backend URL: ${BACKEND_URL}`, colors.yellow);
  log(`Frontend URL: ${FRONTEND_URL}`, colors.yellow);
  log(`WebSocket URL: ${WS_URL}\n`, colors.yellow);

  // Run all tests
  await testBackendHealth();
  await testBackendAPI();
  await testWebSocketConnection();
  await testFrontendServer();
  await testGraphValidation();

  // Print summary
  section('Test Summary');
  log(`Total Tests: ${totalTests}`);
  log(`Passed: ${passedTests}`, colors.green);
  log(`Failed: ${failedTests}`, failedTests > 0 ? colors.red : colors.green);
  log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%\n`);

  if (failedTests === 0) {
    log('🎉 ALL TESTS PASSED! 🎉', colors.green);
  } else {
    log('⚠️  SOME TESTS FAILED', colors.red);
    process.exit(1);
  }
}

// Check if ws module is available
try {
  require('ws');
} catch (e) {
  log('\n⚠️  Warning: "ws" module not found. WebSocket tests will be skipped.', colors.yellow);
  log('Install with: npm install ws\n', colors.yellow);
}

// Run tests
runTests().catch((error) => {
  log(`\n❌ Test suite failed: ${error.message}`, colors.red);
  process.exit(1);
});
