class MailService {
  async sendActivationMail(email, link) {
    console.log(`Activation link for ${email}: ${link}`);
  }

  async sendTwoFactorCode(email, code) {
    console.log(`2FA code for ${email}: ${code}`);
  }

  async sendOtpCode(email, code) {
    console.log(`OTP code for ${email}: ${code}`);
  }
}

export default new MailService();
