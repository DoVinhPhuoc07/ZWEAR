const nodemailer = require("nodemailer")

const supportController = {
  async sendSupportMail(req, res) {
    try {
      const { to_name, user_email, message } = req.body

      if (!to_name || !user_email || !message) {
        return res.status(400).json({ message: "Thiếu thông tin gửi mail." })
      }

      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      })

      // Kiểm tra transporter trước khi gửi
      await transporter.verify()
      console.log("SMTP connection verified!")

      await transporter.sendMail({
        from: `"${to_name}" <${user_email}>`,
        to: process.env.EMAIL_USER,
        subject: `[Support] Liên hệ từ khách hàng`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #6b46c1; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0; font-size: 24px;">Yêu Cầu Hỗ Trợ Mới</h2>
              <p style="margin: 5px 0 0; font-size: 14px;">Từ khách hàng của bạn</p>
            </div>
            <div style="padding: 20px;">
              <p style="font-size: 16px; margin-bottom: 15px;">Xin chào,</p>
              <p style="font-size: 16px; margin-bottom: 15px;">Bạn nhận được một yêu cầu hỗ trợ mới từ khách hàng:</p>
              
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 120px;">Tên khách hàng:</td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;">${to_name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Email:</td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><a href="mailto:${user_email}" style="color: #6b46c1; text-decoration: none;">${user_email}</a></td>
                </tr>
              </table>

              <p style="font-size: 16px; margin-bottom: 10px; font-weight: bold;">Nội dung tin nhắn:</p>
              <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 15px; color: #555;">
                ${message}
              </div>
            </div>
            <div style="background-color: #f0f4f8; padding: 15px; text-align: center; font-size: 12px; color: #777;">
              <p style="margin: 5px 0 0;">&copy; ${new Date().getFullYear()} Zwear. Mọi quyền được bảo lưu.</p>
            </div>
          </div>
        `,
      })

      res.json({ success: true, message: "Gửi mail thành công!" })
    } catch (error) {
      console.error("Lỗi gửi mail support:", error)
      res.status(500).json({ message: "Gửi mail thất bại.", error: error.message })
    }
  },
}

module.exports = supportController
