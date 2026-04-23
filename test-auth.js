// test-auth.js - Simple API testing script
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api/auth';

async function testAuth() {
  console.log('🚀 Testing Dolhyn Auth API...\n');

  try {
    // Test ping
    console.log('📡 Testing server ping...');
    const ping = await fetch('http://localhost:5000/api/ping');
    const pingData = await ping.json();
    console.log('✅ Server is running:', pingData);

    // Test registration
    console.log('\n📝 Testing user registration...');
    const registerResponse = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      })
    });
    const registerData = await registerResponse.json();
    console.log('✅ Registration result:', registerData);

    // Test login (should require 2FA)
    console.log('\n🔐 Testing login (should require 2FA)...');
    const loginResponse = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    const loginData = await loginResponse.json();
    console.log('✅ Login result:', loginData);

    if (loginData.requiresTwoFactor) {
      console.log('📱 2FA required. Check server console for code...');

      // For demo, we'll assume the code is 123456
      console.log('\n🔢 Testing 2FA verification...');
      const twoFaResponse = await fetch(`${API_BASE}/login-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: loginData.userId,
          code: '123456' // This should match the code in server console
        })
      });
      const twoFaData = await twoFaResponse.json();
      console.log('✅ 2FA verification result:', twoFaData);

      if (twoFaData.accessToken) {
        // Test getting users
        console.log('\n👥 Testing get users...');
        const usersResponse = await fetch(`${API_BASE}/users`, {
          headers: {
            'Authorization': `Bearer ${twoFaData.accessToken}`
          }
        });
        const usersData = await usersResponse.json();
        console.log('✅ Users list:', usersData);
      }
    }

    // Test OTP
    console.log('\n📧 Testing OTP send...');
    const otpSendResponse = await fetch(`${API_BASE}/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com'
      })
    });
    const otpSendData = await otpSendResponse.json();
    console.log('✅ OTP send result:', otpSendData);

    console.log('\n🔍 Check server console for OTP code...');

    // Test OTP verification
    console.log('\n✅ Testing OTP verification...');
    const otpVerifyResponse = await fetch(`${API_BASE}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        code: '123456' // Should match server console
      })
    });
    const otpVerifyData = await otpVerifyResponse.json();
    console.log('✅ OTP verification result:', otpVerifyData);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAuth();