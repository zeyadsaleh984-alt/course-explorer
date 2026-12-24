const sendEmail = require("./email");

async function testEmail() {
  try {
    const result = await sendEmail({
      to: "zeyadsaleh984@gmail.com",
      subject: "CourseHub Email Test",
      html: "<h1>Welcome to CourseHub!</h1><p>Email system is working successfully.</p>",
    });

    console.log("Email sent successfully:", result);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
}

testEmail();
