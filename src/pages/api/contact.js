// src/pages/api/contact.js
import { Resend } from 'resend';

const resend = new Resend(import.meta.env.RESEND_API_KEY);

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
        
        // 发送邮件使用 Resend
        const emailResult = await resend.emails.send({
            from: 'onboarding@resend.dev', // 替换为你的域名
            to: ['dowkean@gmail.com'], // 替换为你的邮箱
            subject: `New Contact Form Message from ${name}`,
            html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, '<br>')}</p>
                <hr>
                <p><small>Sent from your website contact form</small></p>
            `,
            text: `
                New Contact Form Submission
                
                Name: ${name}
                Email: ${email}
                Message: ${message}
                
                Sent from your website contact form
            `
        });
        
        console.log('📧 Email sent successfully:', emailResult);
        console.log('✨✨✨✨✨✨✨✨✨✨✨✨✨✨');
        
        return new Response(
            JSON.stringify({
                success: true,
                message: 'Message sent successfully!',
                emailId: emailResult.id
            }),
            {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        
    } catch (error) {
        console.log('💥💥💥 ERROR:', error.message);
        console.log('Stack:', error.stack);
        
        // 如果是 Resend API 错误，提供更详细的信息
        if (error.name === 'ResendError') {
            console.log('Resend API Error:', error);
        }
        
        return new Response(
            JSON.stringify({ 
                error: 'Failed to send message. Please try again later.' 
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
            message: 'Contact API is working with Resend integration!' 
        }),
        {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
}