// controllers/otpController.js
const db = require('../models');

// توليد وإرسال OTP
exports.generateOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    // توليد رمز OTP من 6 أرقام
    const otp_code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // مدة صلاحية OTP (5 دقائق)
    const expires_at = new Date(Date.now() + 5 * 60 * 1000);

    // حذف الرموز القديمة غير المستخدمة لنفس الرقم
    await db.OtpCode.destroy({
      where: {
        phone,
        is_used: false
      }
    });

    // حفظ OTP الجديد
    const otp = await db.OtpCode.create({
      phone,
      otp_code,
      expires_at
    });

    // هنا يتم إرسال OTP عبر SMS (يحتاج لخدمة SMS)
    // في بيئة التطوير، نعيد الكود في الاستجابة
    // في الإنتاج، يجب إزالة هذا السطر
    console.log(`OTP for ${phone}: ${otp_code}`);

    res.status(200).json({
      success: true,
      message: 'تم إرسال رمز التحقق بنجاح',
      // في بيئة التطوير فقط
      ...(process.env.NODE_ENV === 'development' && { otp_code })
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إرسال رمز التحقق',
      error: error.message
    });
  }
};

// التحقق من OTP
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp_code } = req.body;

    const otp = await db.OtpCode.findOne({
      where: {
        phone,
        otp_code,
        is_used: false
      },
      order: [['created_at', 'DESC']]
    });

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: 'رمز التحقق غير صحيح'
      });
    }

    // التحقق من انتهاء الصلاحية
    if (new Date() > otp.expires_at) {
      return res.status(400).json({
        success: false,
        message: 'انتهت صلاحية رمز التحقق'
      });
    }

    // تحديد الرمز كمستخدم
    await otp.update({ is_used: true });

    res.status(200).json({
      success: true,
      message: 'تم التحقق بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في التحقق من الرمز',
      error: error.message
    });
  }
};

// إعادة إرسال OTP
exports.resendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    // التحقق من آخر OTP تم إرساله
    const lastOTP = await db.OtpCode.findOne({
      where: { phone },
      order: [['created_at', 'DESC']]
    });

    // منع إعادة الإرسال قبل مرور دقيقة واحدة
    if (lastOTP) {
      const timeDiff = (new Date() - new Date(lastOTP.created_at)) / 1000; // بالثواني
      if (timeDiff < 60) {
        return res.status(429).json({
          success: false,
          message: `يرجى الانتظار ${Math.ceil(60 - timeDiff)} ثانية قبل إعادة الإرسال`
        });
      }
    }

    // توليد رمز جديد
    const otp_code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000);

    // حذف الرموز القديمة
    await db.OtpCode.destroy({
      where: {
        phone,
        is_used: false
      }
    });

    // حفظ OTP الجديد
    await db.OtpCode.create({
      phone,
      otp_code,
      expires_at
    });

    console.log(`Resent OTP for ${phone}: ${otp_code}`);

    res.status(200).json({
      success: true,
      message: 'تم إعادة إرسال رمز التحقق بنجاح',
      ...(process.env.NODE_ENV === 'development' && { otp_code })
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إعادة إرسال رمز التحقق',
      error: error.message
    });
  }
};

// حذف الرموز المنتهية الصلاحية (يمكن استخدامها في Cron Job)
exports.cleanupExpiredOTPs = async (req, res) => {
  try {
    const result = await db.OtpCode.destroy({
      where: {
        expires_at: {
          [db.Sequelize.Op.lt]: new Date()
        }
      }
    });

    res.status(200).json({
      success: true,
      message: `تم حذف ${result} رمز منتهي الصلاحية`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تنظيف الرموز',
      error: error.message
    });
  }
};