const axios = require('axios');

async function testOTP() {
  try {
    console.log('⏳ Mengirim request registrasi...');
    const response = await axios.post('http://localhost:5000/api/auth/daftar', {
      name: 'Test User',
      email: 'testuser' + Date.now() + '@example.com',
      phone: '08123456789',
      password: 'password123',
      nik: '3201012000000001',
      role: 'warga'
    });

    console.log('✅ Berhasil! Lihat terminal backend untuk OTP!');
    console.log('Response:', response.data);
  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testOTP();
