import * as brevo from '@getbrevo/brevo';

// Initialize Brevo API client
const apiInstance = new brevo.TransactionalEmailsApi();
apiInstance.setApiKey(
  brevo.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY || ''
);

interface EmailOptions {
  to: string;
  toName?: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

interface OTPEmailOptions {
  to: string;
  name: string;
  otp: string;
  expiryMinutes?: number;
}

interface CollaboratorNotificationOptions {
  companyName: string;
  contactPerson: string;
  email: string;
  collaborationType: string;
}

/**
 * Send a transactional email using Brevo
 */
export const sendEmail = async (options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    const sendSmtpEmail = new brevo.SendSmtpEmail();
    
    sendSmtpEmail.sender = {
      name: process.env.EMAIL_SENDER_NAME || 'NACOS FUDMA Hub',
      email: process.env.EMAIL_SENDER_ADDRESS || 'noreply@nacosfudma.org'
    };
    
    sendSmtpEmail.to = [{ email: options.to, name: options.toName }];
    sendSmtpEmail.subject = options.subject;
    sendSmtpEmail.htmlContent = options.htmlContent;
    
    if (options.textContent) {
      sendSmtpEmail.textContent = options.textContent;
    }

    const response = await apiInstance.sendTransacEmail(sendSmtpEmail);
    
    console.log('Email sent successfully:', response.body);
    return { success: true, messageId: (response.body as any).messageId };
  } catch (error: any) {
    console.error('Failed to send email:', error.message || error);
    return { success: false, error: error.message || 'Failed to send email' };
  }
};

/**
 * Send OTP verification email to a student
 */
export const sendOTPEmail = async (options: OTPEmailOptions): Promise<{ success: boolean; error?: string }> => {
  const expiryMinutes = options.expiryMinutes || 10;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email - NACOS FUDMA Hub</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="width: 600px; max-width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="padding: 40px 40px 20px; text-align: center; background-color: #1a5f2a; border-radius: 8px 8px 0 0;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px;">NACOS FUDMA Hub</h1>
                  <p style="margin: 10px 0 0; color: #90EE90; font-size: 14px;">Nigeria Association of Computing Students</p>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px;">
                  <h2 style="margin: 0 0 20px; color: #333333; font-size: 22px;">Verify Your Email Address</h2>
                  <p style="margin: 0 0 20px; color: #555555; font-size: 16px; line-height: 1.6;">
                    Hello <strong>${options.name}</strong>,
                  </p>
                  <p style="margin: 0 0 30px; color: #555555; font-size: 16px; line-height: 1.6;">
                    Thank you for registering with NACOS FUDMA Hub. Please use the following OTP to verify your email address:
                  </p>
                  
                  <!-- OTP Box -->
                  <div style="text-align: center; margin: 30px 0;">
                    <div style="display: inline-block; background-color: #f0f8f0; border: 2px dashed #1a5f2a; border-radius: 8px; padding: 20px 40px;">
                      <span style="font-size: 36px; font-weight: bold; color: #1a5f2a; letter-spacing: 8px;">${options.otp}</span>
                    </div>
                  </div>
                  
                  <p style="margin: 30px 0 0; color: #888888; font-size: 14px; text-align: center;">
                    ⏰ This code will expire in <strong>${expiryMinutes} minutes</strong>
                  </p>
                  
                  <hr style="margin: 30px 0; border: none; border-top: 1px solid #eeeeee;">
                  
                  <p style="margin: 0; color: #999999; font-size: 13px; text-align: center;">
                    If you didn't request this verification, please ignore this email.
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding: 20px 40px; background-color: #f9f9f9; border-radius: 0 0 8px 8px; text-align: center;">
                  <p style="margin: 0; color: #999999; font-size: 12px;">
                    © ${new Date().getFullYear()} NACOS FUDMA Hub. All rights reserved.<br>
                    Federal University Dutsin-Ma, Katsina State, Nigeria
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const textContent = `
    NACOS FUDMA Hub - Verify Your Email
    
    Hello ${options.name},
    
    Thank you for registering with NACOS FUDMA Hub. Please use the following OTP to verify your email address:
    
    Your OTP: ${options.otp}
    
    This code will expire in ${expiryMinutes} minutes.
    
    If you didn't request this verification, please ignore this email.
    
    © ${new Date().getFullYear()} NACOS FUDMA Hub. All rights reserved.
  `;

  return sendEmail({
    to: options.to,
    toName: options.name,
    subject: `${options.otp} - Verify Your NACOS FUDMA Hub Account`,
    htmlContent,
    textContent
  });
};

/**
 * Send notification email to team about new collaborator/sponsor application
 */
export const sendCollaboratorNotification = async (
  options: CollaboratorNotificationOptions
): Promise<{ success: boolean; error?: string }> => {
  const teamEmail = process.env.TEAM_NOTIFICATION_EMAIL || 'team@nacosfudma.org';
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Collaboration Application - NACOS FUDMA Hub</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="width: 600px; max-width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="padding: 40px 40px 20px; text-align: center; background-color: #2563eb; border-radius: 8px 8px 0 0;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 24px;">🤝 New Collaboration Application</h1>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px; color: #555555; font-size: 16px; line-height: 1.6;">
                    A new collaboration/sponsorship application has been submitted on NACOS FUDMA Hub.
                  </p>
                  
                  <!-- Details Card -->
                  <div style="background-color: #f8fafc; border-radius: 8px; padding: 24px; margin: 20px 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                      <tr>
                        <td style="padding: 8px 0; color: #666666; font-size: 14px; width: 140px;">Company Name:</td>
                        <td style="padding: 8px 0; color: #333333; font-size: 14px; font-weight: bold;">${options.companyName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #666666; font-size: 14px;">Contact Person:</td>
                        <td style="padding: 8px 0; color: #333333; font-size: 14px; font-weight: bold;">${options.contactPerson}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #666666; font-size: 14px;">Email:</td>
                        <td style="padding: 8px 0; color: #333333; font-size: 14px;">
                          <a href="mailto:${options.email}" style="color: #2563eb; text-decoration: none;">${options.email}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #666666; font-size: 14px;">Collaboration Type:</td>
                        <td style="padding: 8px 0;">
                          <span style="display: inline-block; background-color: #dbeafe; color: #1d4ed8; padding: 4px 12px; border-radius: 16px; font-size: 13px; font-weight: 500;">
                            ${options.collaborationType}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #666666; font-size: 14px;">Submitted:</td>
                        <td style="padding: 8px 0; color: #333333; font-size: 14px;">${new Date().toLocaleString('en-NG', { dateStyle: 'full', timeStyle: 'short' })}</td>
                      </tr>
                    </table>
                  </div>
                  
                  <p style="margin: 20px 0 0; color: #555555; font-size: 14px; line-height: 1.6;">
                    Please review this application and take appropriate action.
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding: 20px 40px; background-color: #f9f9f9; border-radius: 0 0 8px 8px; text-align: center;">
                  <p style="margin: 0; color: #999999; font-size: 12px;">
                    NACOS FUDMA Hub Admin Notification<br>
                    This is an automated message.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const textContent = `
    New Collaboration Application - NACOS FUDMA Hub
    
    A new collaboration/sponsorship application has been submitted:
    
    Company Name: ${options.companyName}
    Contact Person: ${options.contactPerson}
    Email: ${options.email}
    Collaboration Type: ${options.collaborationType}
    Submitted: ${new Date().toLocaleString('en-NG')}
    
    Please review this application and take appropriate action.
    
    NACOS FUDMA Hub Admin Notification
  `;

  return sendEmail({
    to: teamEmail,
    toName: 'NACOS FUDMA Team',
    subject: `New ${options.collaborationType} Collaboration Application from ${options.companyName}`,
    htmlContent,
    textContent
  });
};
