const testLogin = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'superadmin@admin.com',
        password: 'admin123'
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Login successful!');
      console.log('User:', data.name);
      console.log('Email:', data.email);
      console.log('Role:', data.role);
      console.log('Token received:', data.token ? 'Yes' : 'No');
    } else {
      console.error('❌ Login failed!');
      console.error('Error:', data.message);
    }
  } catch (error) {
    console.error('❌ Login failed!');
    console.error('Error:', error.message);
  }
};

testLogin();
