const sendEmail = async (options) => {
   try {
      const BREVO_API_KEY = process.env.BREVO_API_KEY?.trim();
      if (!BREVO_API_KEY) { 
         console.error("Missing Brevo API key in the .env file");
         throw new Error("Missing email Api key");
      }

      const data = {
         sender: { 
            name: "NestGen",
            email: process.env.EMAIL_USER         },
         to: [{ email: options.email }],
         subject: options.subject,
         htmlContent: options.message,
      };


      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
         method: "POST",
         headers: {
            "Content-Type": "application/json",
            "api-key": BREVO_API_KEY,
            "Accept": "application/json",
         },
         body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
         console.log(`Email sent successfully:`, result.messageId);
      } else {
         console.error(`Brevo Api key error:`, result);
         throw new Error(result.message || `could not send email via Brevo`);
      }
} 


catch (error) {
       console.error(`Brevo email error:`, error.message);
         throw new Error(`could not send email via Brevo`);
   }
};

export default sendEmail;

