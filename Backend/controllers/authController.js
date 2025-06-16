// form validation đk,đn, quên mk
// cài zod npm install zod
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const nodemailer = require('nodemailer');
const crypto = require("crypto");
const { z } = require("zod");

const registerSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
    name: z.string().min(1, "Tên không được để trống"),
    phone: z.string().min(1, "Số điện thoại không được để trống"),
    address: z.string().min(1, "Địa chỉ không được để trống")
  });
  const confirmAccountSchema = z.object({
    email: z.string().email("Email không hợp lệ"),
    token: z.string().min(1, "Token không hợp lệ") // Ensure token is provided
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

            const confirmUrl = `http://localhost:5173/confirm-account?email=${email}&token=${confirmationToken}`;
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Xác nhận tài khoản zwear',
                html: `<div>
                    <h2>Chào mừng bạn đến với zwear!</h2>
                    <p>Vui lòng xác nhận tài khoản bằng cách nhấn vào liên kết dưới đây:</p>
                    <a href="${confirmUrl}">Xác nhận tài khoản</a>
                    <p>Nếu bạn không đăng ký, vui lòng bỏ qua email này.</p>
                </div>`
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
                html: `<div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333; background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; margin: auto;">
                            <h1 style="color: #0F3460; text-align: center; font-size: 24px;">Đặt lại mật khẩu Zwear</h1>
                            <p style="font-size: 16px; text-align: center; margin-bottom: 20px;">
                                Nhấp vào liên kết dưới đây để đặt lại mật khẩu của bạn:
                            </p>
                            <div style="text-align: center;">
                                <a href="http://localhost:5173/reset-password?email=${email}&token=${resetToken}" 
                                style="display: inline-block; padding: 10px 20px; color: #fff; background-color: #0F3460; text-decoration: none; border-radius: 5px; font-size: 16px;">
                                    Đặt lại mật khẩu
                                </a>
                            </div>
                            <p style="font-size: 14px; color: #777; text-align: center; margin-top: 20px;">
                                Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
                            </p>
                        </div>`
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

