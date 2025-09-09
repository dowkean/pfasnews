// src/pages/api/contact.js
export async function POST(context) {
  console.log('🚀🚀🚀 Astro Contact API CALLED!!! 🚀🚀🚀');
  console.log('Time:', new Date().toISOString());

  try {
    const { request } = context;
    console.log('📥 Request received');

    const contentType = request.headers.get('content-type') || '';
    console.log('Content-Type:', contentType);

    let data;
    if (contentType.includes('application/json')) {
      const text = await request.text();
      if (!text || text.trim() === '') {
        throw new Error('Empty request body');
      }
      data = JSON.parse(text);
      console.log('📋 JSON data parsed successfully');
    } else if (contentType.includes('multipart/form-data') || contentType.includes('form-urlencoded')) {
      const formData = await request.formData();
      data = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
      };
      console.log('📋 FormData parsed successfully');
    } else {
      return new Response(
        JSON.stringify({ error: 'Unsupported Content-Type' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { name, email, message } = data;

    // 验证必填字段
    if (!name || !email || !message) {
      console.log('Missing fields:', { name: !!name, email: !!email, message: !!message });
      return new Response(
        JSON.stringify({ error: 'All fields are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 验证字段格式
    if (typeof name !== 'string' || name.length > 100) {
      return new Response(
        JSON.stringify({ error: 'Invalid name: must be a string and less than 100 characters' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof email !== 'string' || !emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (typeof message !== 'string' || message.length > 1000) {
      return new Response(
        JSON.stringify({ error: 'Invalid message: must be a string and less than 1000 characters' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('✨ FORM SUBMISSION DATA:');
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Message:', message);

    // 检查环境变量
    const accessKey = import.meta.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      console.log('❌ WEB3FORMS_ACCESS_KEY not found');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 使用 Web3Forms API 发送邮件
    const formData = new FormData();
    formData.append('access_key', accessKey);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('message', message);
    formData.append('subject', `New Contact Form Message from ${name}`);
    formData.append('from_name', 'Website Contact Form');
    formData.append('to_name', 'Dow Kean');

    console.log('📤 Sending to Web3Forms...');

    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData,
    });

    console.log('Web3Forms Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log('Web3Forms Error Response:', errorText);
      let errorMessage = 'Failed to send message to Web3Forms';
      if (response.status === 429) {
        errorMessage = 'Submission limit reached. Please try again later.';
      }
      throw new Error(`${errorMessage} (Status: ${response.status})`);
    }

    const result = await response.json();
    console.log('Web3Forms Response:', result);

    if (result.success) {
      console.log('📧 Email sent successfully via Web3Forms');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Message sent successfully!',
          submissionId: result.message || 'submitted',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } else {
      throw new Error(`Web3Forms Error: ${result.message || 'Unknown error'}`);
    }
  } catch (error) {
    console.log('💥💥💥 ERROR:', error.message);
    console.log('Stack:', error.stack);
    return new Response(
      JSON.stringify({ error: 'Failed to send message. Please try again later.', details: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function GET(context) {
  console.log('🔍 GET request to contact API');
  const accessKey = import.meta.env.WEB3FORMS_ACCESS_KEY;
  const hasKey = !!accessKey;

  return new Response(
    JSON.stringify({ 
      message: 'Contact API is working with Web3Forms integration!',
      hasAccessKey: hasKey,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}