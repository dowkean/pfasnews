// src/pages/api/contact.js

export async function POST(context) {
    console.log('🚀🚀🚀 Astro Contact API CALLED!!! 🚀🚀🚀');
    console.log('Time:', new Date().toISOString());
    
    try {
        const { request } = context;
        console.log('📥 Request received');
        
        // 解析 JSON 数据
        const data = await request.json();
        console.log('📋 JSON data parsed');
        
        const { name, email, message } = data;
        
        // 验证必填字段
        if (!name || !email || !message) {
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
        
        // 使用 Web3Forms API 发送邮件
        const formData = new FormData();
        formData.append('access_key', import.meta.env.WEB3FORMS_ACCESS_KEY); // 你需要设置这个环境变量
        formData.append('name', name);
        formData.append('email', email);
        formData.append('message', message);
        formData.append('subject', `New Contact Form Message from ${name}`);
        
        // 可选：添加更多字段
        formData.append('from_name', 'Website Contact Form');
        formData.append('to_name', 'Dow Kean');
        
        // 发送到 Web3Forms
        const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            console.log('📧 Email sent successfully via Web3Forms');
            console.log('Web3Forms Response:', result);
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
                details: error.message // 开发时可以看到详细错误，生产环境可以移除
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
    return new Response(
        JSON.stringify({ 
            message: 'Contact API is working with Web3Forms integration!' 
        }),
        {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
}