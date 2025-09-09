// src/pages/api/contact.js
import { Resend } from "resend";

// 这里改为 process.env，避免在 build 时丢失
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(context) {
	console.log("🚀🚀🚀 Astro Contact API CALLED!!! 🚀🚀🚀");
	console.log("Time:", new Date().toISOString());

	try {
		const { request } = context;
		console.log("📥 Request received");

		const data = await request.json();
		console.log("📋 JSON data parsed");

		const { name, email, message } = data;

		if (!name || !email || !message) {
			return new Response(
				JSON.stringify({ error: "All fields are required" }),
				{ status: 400, headers: { "Content-Type": "application/json" } },
			);
		}

		console.log("✨ FORM SUBMISSION DATA:", { name, email, message });

		const emailResult = await resend.emails.send({
			from: "onboarding@resend.dev", // 你可以换成你的域名邮箱
			to: ["dowkean@gmail.com"],
			subject: `New Contact Form Message from ${name}`,
			html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, "<br>")}</p>
                <hr>
                <p><small>Sent from your website contact form</small></p>
            `,
			text: `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nMessage: ${message}\n\nSent from your website contact form`,
		});

		console.log("📧 Email sent successfully:", emailResult);

		return new Response(
			JSON.stringify({
				success: true,
				message: "Message sent successfully!",
				emailId: emailResult.id,
			}),
			{ status: 200, headers: { "Content-Type": "application/json" } },
		);
	} catch (error) {
		console.log("💥 ERROR:", error.message);

		return new Response(
			JSON.stringify({
				error: "Failed to send message. Please try again later.",
			}),
			{ status: 500, headers: { "Content-Type": "application/json" } },
		);
	}
}

export async function GET() {
	return new Response(
		JSON.stringify({
			message: "Contact API is working with Resend integration!",
		}),
		{ status: 200, headers: { "Content-Type": "application/json" } },
	);
}
