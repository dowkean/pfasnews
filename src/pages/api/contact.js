// src/pages/api/contact.js

export async function POST(context) {
    console.log('🚀🚀🚀 Astro Contact API CALLED!!! 🚀🚀🚀');
    console.log('Time:', new Date().toISOString());
    
    try {
        const { request } = context;
        console.log('📥 Request received');
        
        // 检查 Content-Type
        const contentType = request.headers.get('content-type');
        console.log('Content-Type:', contentType);
        
        let data;
        
        // 更安全的数据解析
        try {
            // 先获取原始文本
            const text = await request.text();
            console.log('Raw request body:', text);
            
            if (!text || text.trim() === '') {
                throw new Error('Empty request body');
            }
            
            // 然后解析 JSON
            data = JSON.parse(text);
            console.log('📋 JSON data parsed successfully');
        } catch (parseError) {
            console.log('JSON Parse Error:', parseError.message);
            return new Response(
                JSON.stringify({ 
                    error: 'Invalid JSON data',
                    details: 'Request body is not valid JSON'
                }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }
        
        const { name, email, message } = data;
        
        // 验证必填字段
        if (!name || !email || !message) {
            console.log('Missing fields:', { name: !!name, email: !!email, message: !!message });
            return new Response(
                JSON.stringify({ error: 'All fields are required' }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                }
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
                JSON.stringify({ 
                    error: 'Server configuration error',
                    details: 'Missing Web3Forms access key'
                }),
                {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                }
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
        
        // 发送到 Web3Forms
        const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData
        });
        
        console.log('Web3Forms Response Status:', response.status);
        
        // 检查响应
        if (!response.ok) {
            const errorText = await response.text();
            console.log('Web3Forms Error Response:', errorText);
            throw new Error(`Web3Forms API returned ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('Web3Forms Response:', result);
        
        if (result.success) {
            console.log('📧 Email sent successfully via Web3Forms');
            console.log('✨✨✨✨✨✨✨✨✨✨✨✨✨✨');
            
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'Message sent successfully!',
                    submissionId: result.message || 'submitted'
                }),
                {
                    status: 200,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );
        } else {
            throw new Error(`Web3Forms Error: ${result.message || 'Unknown error'}`);
        }
        
    } catch (error) {
        console.log('💥💥💥 ERROR:', error.message);
        console.log('Stack:', error.stack);
        
        return new Response(
            JSON.stringify({ 
                error: 'Failed to send message. Please try again later.',
                details: error.message
            }),
            {
                status: 500,
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
    }
}

export async function GET(context) {
    console.log('🔍 GET request to contact API');
    
    // 测试环境变量
    const accessKey = import.meta.env.WEB3FORMS_ACCESS_KEY;
    const hasKey = !!accessKey;
    
    return new Response(
        JSON.stringify({ 
            message: 'Contact API is working with Web3Forms integration!',
            hasAccessKey: hasKey,
            keyPreview: hasKey ? accessKey.substring(0, 8) + '...' : 'not set'
        }),
        {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
}