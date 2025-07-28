const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const nodemailer = require('nodemailer');
const crypto = require("crypto");
const { z } = require("zod");
const FRONTEND_URL = process.env.FRONTEND_URL

const registerSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    name: z.string().min(1, "Tên không được để trống"),
    phone: z.string().min(1, "Số điện thoại không được để trống"),
    address: z.string().min(1, "Địa chỉ không được để trống")
});

const loginSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(1, "Mật khẩu không được để trống")
});

const confirmAccountSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    token: z.string().min(1, "Token không hợp lệ")
});

const checkTokenSchema = z.object({
    token: z.string().min(1, "Token không hợp lệ.")
});

const forgotPasswordSchema = z.object({
    email: z.string().email("Email không hợp lệ")
});

const resetPasswordSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    token: z.string().min(1, "Token không hợp lệ."),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.")
});

const authController = {
    // Đăng ký
    async registerUser(req, res) {
        try {
            console.log("Bắt đầu đăng ký...");
            const validatedData = registerSchema.parse(req.body);
            const { email, password, name, phone, address } = validatedData;

            // Kiểm tra email đã tồn tại chưa
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                console.log("Email đã tồn tại");
                return res.status(400).json({ message: 'Email đã tồn tại' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);
            const confirmationToken = crypto.randomBytes(32).toString("hex");

            const user = await User.create({
                email,
                password: hashedPassword,
                name,
                phone,
                address,
                confirmation_token: confirmationToken,
                is_confirmed: false,
                voucher_id: null, // Thêm dòng này
            });

            console.log("Tạo user thành công, chuẩn bị gửi mail...");

            // Gửi email xác nhận
            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: true,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const confirmUrl = `${FRONTEND_URL}/confirm-account?email=${email}&token=${confirmationToken}`;
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Xác nhận tài khoản zwear',
                html: `
                    <!DOCTYPE html>
                    <html lang="vi">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Xác nhận tài khoản Zwear</title>
                    </head>
                    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
                        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
                            <!-- Header -->
                            <div style="background: linear-gradient(135deg, #0F3460 0%, #16537e 100%); padding: 40px 30px; text-align: center;">
                                <div style="background-color: rgba(255,255,255,0.1); display: inline-block; padding: 15px; border-radius: 50%; margin-bottom: 20px;">
                                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M2 17L12 22L22 17" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M2 12L12 17L22 12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </div>
                                <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">ZWEAR</h1>
                                <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Xác nhận tài khoản</p>
                            </div>
                            
                            <!-- Content -->
                            <div style="padding: 50px 40px;">
                                <div style="text-align: center; margin-bottom: 40px;">
                                    <h2 style="color: #2d3748; font-size: 24px; font-weight: 600; margin: 0 0 15px 0; line-height: 1.3;">
                                        Chào mừng ${name} đến với ZWEAR!
                                    </h2>
                                    <p style="color: #718096; font-size: 16px; line-height: 1.6; margin: 0;">
                                        Cảm ơn bạn đã đăng ký tài khoản. Để hoàn tất quá trình đăng ký, vui lòng xác nhận địa chỉ email của bạn bằng cách nhấp vào nút bên dưới.
                                    </p>
                                </div>
                                
                                <!-- Button -->
                                <div style="text-align: center; margin: 40px 0;">
                                    <a href="${confirmUrl}" 
                                       style="display: inline-block; background: linear-gradient(135deg, #0F3460 0%, #16537e 100%); 
                                              color: white; text-decoration: none; padding: 16px 32px; border-radius: 8px; 
                                              font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(15, 52, 96, 0.4);
                                              transition: all 0.3s ease;">
                                        Xác nhận tài khoản
                                    </a>
                                </div>
                                
                                <!-- Alternative link -->
                                <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 30px 0;">
                                    <p style="color: #4a5568; font-size: 14px; margin: 0 0 10px 0; font-weight: 600;">
                                        Nếu nút không hoạt động, hãy sao chép và dán liên kết sau vào trình duyệt:
                                    </p>
                                    <p style="color: #0F3460; font-size: 14px; word-break: break-all; margin: 0;">
                                        ${confirmUrl}
                                    </p>
                                </div>
                                
                                <!-- Footer text -->
                                <div style="text-align: center; margin-top: 40px; padding-top: 30px; border-top: 1px solid #e2e8f0;">
                                    <p style="color: #a0aec0; font-size: 14px; line-height: 1.5; margin: 0;">
                                        Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này. Liên kết xác nhận sẽ hết hạn sau 24 giờ.
                                    </p>
                                </div>
                            </div>
                            
                            <!-- Footer -->
                            <div style="background-color: #2d3748; padding: 30px; text-align: center;">
                                <p style="color: #a0aec0; font-size: 14px; margin: 0 0 10px 0;">
                                    © 2024 ZWEAR. Tất cả quyền được bảo lưu.
                                </p>
                                <p style="color: #718096; font-size: 12px; margin: 0;">
                                    Email này được gửi tự động, vui lòng không trả lời.
                                </p>
                            </div>
                        </div>
                    </body>
                    </html>
                `
            };

            console.log('Bắt đầu gửi email xác nhận...');
            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.error("Lỗi khi gửi email xác nhận:", error);
                    return res.status(500).json({ message: "Lỗi gửi email xác nhận. Vui lòng thử lại sau." });
                } else {
                    console.log("Email xác nhận đã được gửi thành công:", info.response);
                    return res.status(201).json({ message: 'Đăng ký thành công, vui lòng xác nhận email.' });
                }
            });
        } catch (error) {
            console.error("Lỗi ngoài try/catch:", error);
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: 'Dữ liệu không hợp lệ',
                    errors: error.errors,
                });
            }
            res.status(500).json({ message: `Đã xảy ra lỗi trong quá trình đăng ký: ${error.message}` });
        }
    },

    async confirmAccount(req, res) {
        const { email, token } = req.query;
        console.log('Email nhận:', email);
        console.log('Token nhận:', token);

        if (!email || !token) {
            return res.status(400).json({ message: 'Thông tin không hợp lệ' });
        }

        try {
            // Tìm user với email và token (có trim)
            const user = await User.findOne({ where: { email, confirmation_token: token.trim() } });

            if (!user) {
                console.log('Không tìm thấy user hoặc token không đúng');
                // Debug thêm:
                const debugUser = await User.findOne({ where: { email } });
                if (!debugUser) {
                    console.log('Không tìm thấy user với email:', email);
                } else {
                    const dbToken = (debugUser.confirmation_token || '').trim();
                    const reqToken = (token || '').trim();
                    console.log('User tìm được nhưng token không khớp.');
                    console.log('Token trong DB:', dbToken);
                    console.log('Token nhận được:', reqToken);
                    console.log('So sánh (sau trim):', dbToken === reqToken);
                    console.log('So sánh (decodeURIComponent):', dbToken === decodeURIComponent(reqToken));
                    console.log('typeof token DB:', typeof dbToken, dbToken.length);
                    console.log('typeof token nhận:', typeof reqToken, reqToken.length);
                }
                return res.status(400).json({ message: 'Liên kết xác nhận không hợp lệ hoặc đã hết hạn' });
            }

            user.is_confirmed = true;
            user.confirmation_token = null;
            await user.save();

            return res.status(200).json({ message: 'Tài khoản của bạn đã được xác nhận thành công' });
        } catch (error) {
            console.error("Lỗi xác nhận tài khoản:", error);
            res.status(500).json({ message: 'Đã xảy ra lỗi khi xác nhận tài khoản' });
        }
    },

    // Đăng nhập
    async loginUser(req, res) {
        const { email, password } = req.body;

        try {
            loginSchema.parse({ email, password });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: 'Dữ liệu không hợp lệ',
                    errors: error.errors,
                });
            }
        }

        // Tìm user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: "Email không tồn tại" });
        }

        // Kiểm tra tài khoản bị khóa
        if (user.is_locked) {
            return res.status(403).json({ message: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ để được mở khóa." });
        }

        // Kiểm tra xác nhận email
        if (!user.is_confirmed) {
            return res.status(403).json({ message: "Tài khoản của bạn chưa được xác nhận. Vui lòng kiểm tra email để xác nhận." });
        }

        // So sánh password
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({ message: "Mật khẩu không đúng" });
        }

        // Tạo token
        const token = jwt.sign(
            { id: user.user_id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ token });
    },

    async checkToken(req, res, next) {
        const { token } = req.headers;

        // Validate token using Zod
        try {
            checkTokenSchema.parse({ token });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: 'Dữ liệu không hợp lệ',
                    errors: error.errors,
                });
            }
        }

        if (!token) {
            return res.status(401).json({ message: "Token không hợp lệ." });
        }

        try {
            jwt.verify(token, 'secret', (err, user) => {
                if (err) {
                    return res.status(401).json({ message: "Token không hợp lệ." });
                }
                req.user = user;
                res.status(200).json({
                    message: "Token hợp lệ.",
                    user: req.user,
                });
                // next();
            });
        } catch (err) {
            return res.status(500).json({ message: "Lỗi server khi xác thực token." });
        }
    },

    async forgotPassword(req, res) {
        const { email } = req.body;

        // Validate input using Zod
        try {
            forgotPasswordSchema.parse({ email });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: 'Dữ liệu không hợp lệ',
                    errors: error.errors,
                });
            }
        }

        if (!email) {
            return res.status(400).json({ message: 'Email không được để trống' });
        }

        try {
            const user = await User.findOne({ where: { email } });
            if (!user) {
                return res.status(404).json({ message: 'Email không tồn tại trong hệ thống' });
            }

            const resetToken = crypto.randomBytes(32).toString("hex");
            const resetTokenExpires = new Date(Date.now() + 3600000).toISOString();

            await user.update({
                reset_token: resetToken,
                reset_token_expires: resetTokenExpires
            });

            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: true,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Yêu cầu đặt lại mật khẩu zwear',
                html: `
                    <!DOCTYPE html>
                    <html lang="vi">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Đặt lại mật khẩu Zwear</title>
                    </head>
                    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
                        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
                            <!-- Header -->
                            <div style="background: linear-gradient(135deg, #0F3460 0%, #16537e 100%); padding: 40px 30px; text-align: center;">
                                <div style="background-color: rgba(255,255,255,0.1); display: inline-block; padding: 15px; border-radius: 50%; margin-bottom: 20px;">
                                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </div>
                                <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">ZWEAR</h1>
                                <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Đặt lại mật khẩu</p>
                            </div>
                            
                            <!-- Content -->
                            <div style="padding: 50px 40px;">
                                <div style="text-align: center; margin-bottom: 40px;">
                                    <h2 style="color: #2d3748; font-size: 24px; font-weight: 600; margin: 0 0 15px 0; line-height: 1.3;">
                                        Yêu cầu đặt lại mật khẩu
                                    </h2>
                                    <p style="color: #718096; font-size: 16px; line-height: 1.6; margin: 0;">
                                        Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Nhấp vào nút bên dưới để tạo mật khẩu mới.
                                    </p>
                                </div>
                                
                                <!-- Button -->
                                <div style="text-align: center; margin: 40px 0;">
                                    <a href="${FRONTEND_URL}/reset-password?email=${email}&token=${resetToken}" 
                                       style="display: inline-block; background: linear-gradient(135deg, #0F3460 0%, #16537e 100%); 
                                              color: white; text-decoration: none; padding: 16px 32px; border-radius: 8px; 
                                              font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(15, 52, 96, 0.4);
                                              transition: all 0.3s ease;">
                                        Đặt lại mật khẩu
                                    </a>
                                </div>
                                
                                <!-- Alternative link -->
                                <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 30px 0;">
                                    <p style="color: #4a5568; font-size: 14px; margin: 0 0 10px 0; font-weight: 600;">
                                        Nếu nút không hoạt động, hãy sao chép và dán liên kết sau vào trình duyệt:
                                    </p>
                                    <p style="color: #0F3460; font-size: 14px; word-break: break-all; margin: 0;">
                                        ${FRONTEND_URL}/reset-password?email=${email}&token=${resetToken}
                                    </p>
                                </div>
                                
                                <!-- Security notice -->
                                <div style="background-color: #fff5f5; border-left: 4px solid #f56565; padding: 15px; margin: 30px 0;">
                                    <p style="color: #c53030; font-size: 14px; margin: 0; font-weight: 600;">
                                        ⚠️ Lưu ý bảo mật
                                    </p>
                                    <p style="color: #742a2a; font-size: 14px; margin: 5px 0 0 0; line-height: 1.4;">
                                        Liên kết này sẽ hết hạn sau 1 giờ vì lý do bảo mật. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
                                    </p>
                                </div>
                                
                                <!-- Footer text -->
                                <div style="text-align: center; margin-top: 40px; padding-top: 30px; border-top: 1px solid #e2e8f0;">
                                    <p style="color: #a0aec0; font-size: 14px; line-height: 1.5; margin: 0;">
                                        Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
                                    </p>
                                </div>
                            </div>
                            
                            <!-- Footer -->
                            <div style="background-color: #2d3748; padding: 30px; text-align: center;">
                                <p style="color: #a0aec0; font-size: 14px; margin: 0 0 10px 0;">
                                    © 2024 ZWEAR. Tất cả quyền được bảo lưu.
                                </p>
                                <p style="color: #718096; font-size: 12px; margin: 0;">
                                    Email này được gửi tự động, vui lòng không trả lời.
                                </p>
                            </div>
                        </div>
                    </body>
                    </html>
                `
            };

            console.log('Bắt đầu gửi email...');
            transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.error("Lỗi khi gửi email:", error);
                    return res.status(500).json({ message: 'Không thể gửi email đặt lại mật khẩu' });
                } else {
                    console.log("Email đặt lại mật khẩu đã được gửi thành công:", info.response);
                    return res.status(200).json({ message: 'Đã gửi email đặt lại mật khẩu' });
                }
            });
        } catch (error) {
            res.status(500).json({ message: `Đã xảy ra lỗi: ${error.message}` });
        }
    },

    async resetPassword(req, res) {
        const { email, token, password } = req.body;

        // Validate input using Zod
        try {
            resetPasswordSchema.parse({ email, token, password });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: 'Dữ liệu không hợp lệ',
                    errors: error.errors,
                });
            }
        }

        try {
            const user = await User.findOne({ where: { email, reset_token: token } });
            if (!user) {
                return res.status(400).json({ message: 'Yêu cầu đã hết hạn, vui lòng thử lại' });
            }

            if (user.reset_token_expires < new Date()) {
                return res.status(400).json({ message: 'Liên kết không hợp lệ hoặc đã hết hạn' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            user.password = hashedPassword;
            user.reset_token = null;
            user.reset_token_expires = null;
            await user.save();

            res.status(200).json({ message: 'Đặt lại mật khẩu thành công' });
        } catch (error) {
            res.status(500).json({ message: `Lỗi: ${error.message}` });
        }
    }
}

module.exports = authController;
