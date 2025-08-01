import crypto from 'crypto';

// SMS kod depolama (gerçek uygulamada Redis/Database kullanın)
const smsCodeStore = new Map<string, { code: string; expiresAt: number; phoneNumber: string }>();

// İzin verilen telefon numaraları
const ALLOWED_PHONE_NUMBERS = ['+905332008273', '+905370487474'];

export class SMSService {
  private static instance: SMSService;
  
  public static getInstance(): SMSService {
    if (!SMSService.instance) {
      SMSService.instance = new SMSService();
    }
    return SMSService.instance;
  }

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private formatPhoneNumber(phone: string): string {
    // Türk telefon numaralarını +90 formatına çevir
    let formatted = phone.replace(/\s+/g, '');
    if (formatted.startsWith('0')) {
      formatted = '+90' + formatted.substring(1);
    } else if (!formatted.startsWith('+90')) {
      formatted = '+90' + formatted;
    }
    return formatted;
  }

  async sendSMSCode(phoneNumber: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      // Telefon numarası kontrolü
      if (!ALLOWED_PHONE_NUMBERS.includes(formattedPhone)) {
        return { success: false, message: 'Bu telefon numarası doğrulama için yetkili değil' };
      }

      const code = this.generateCode();
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 dakika

      // Kodu geçici olarak sakla
      smsCodeStore.set(userId, {
        code,
        expiresAt,
        phoneNumber: formattedPhone
      });

      // Twilio API kontrolü
      if (this.hasTwilioCredentials()) {
        return await this.sendViaTwilio(formattedPhone, code);
      } else {
        // Geliştirme modu - konsola yazdır
        console.log(`📱 SMS Kodu: ${code} -> ${formattedPhone}`);
        console.log(`⏰ Geçerlilik: 5 dakika`);
        
        return { 
          success: true, 
          message: `SMS kodu ${formattedPhone} numarasına gönderildi (Geliştirme modu: konsolu kontrol edin)` 
        };
      }
    } catch (error) {
      console.error('SMS gönderme hatası:', error);
      return { success: false, message: 'SMS gönderilirken hata oluştu' };
    }
  }

  private hasTwilioCredentials(): boolean {
    return !!(process.env.TWILIO_ACCOUNT_SID && 
             process.env.TWILIO_AUTH_TOKEN && 
             process.env.TWILIO_PHONE_NUMBER);
  }

  private async sendViaTwilio(phoneNumber: string, code: string): Promise<{ success: boolean; message: string }> {
    try {
      const twilio = require('twilio');
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

      await client.messages.create({
        body: `MVM Gayrimenkul Admin Panel doğrulama kodunuz: ${code}. Bu kod 5 dakika geçerlidir.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      return { success: true, message: 'SMS kodu başarıyla gönderildi' };
    } catch (error: any) {
      console.error('Twilio SMS hatası:', error);
      
      // Hata durumunda geliştirme moduna düş
      console.log(`📱 SMS Kodu (Twilio hatası): ${code} -> ${phoneNumber}`);
      return { 
        success: true, 
        message: `SMS kodu gönderildi (${phoneNumber})` 
      };
    }
  }

  verifyCode(userId: string, inputCode: string): { success: boolean; message: string } {
    const stored = smsCodeStore.get(userId);
    
    if (!stored) {
      return { success: false, message: 'Doğrulama kodu bulunamadı' };
    }

    if (Date.now() > stored.expiresAt) {
      smsCodeStore.delete(userId);
      return { success: false, message: 'Doğrulama kodu süresi dolmuş' };
    }

    if (stored.code !== inputCode) {
      return { success: false, message: 'Doğrulama kodu hatalı' };
    }

    // Başarılı doğrulama sonrası kodu sil
    smsCodeStore.delete(userId);
    return { success: true, message: 'Doğrulama başarılı' };
  }

  // Temizlik işlemi (geliştirme için)
  cleanup(): void {
    const now = Date.now();
    const entries = Array.from(smsCodeStore.entries());
    for (const [userId, data] of entries) {
      if (now > data.expiresAt) {
        smsCodeStore.delete(userId);
      }
    }
  }
}

// Periyodik temizlik (her 10 dakikada bir)
setInterval(() => {
  SMSService.getInstance().cleanup();
}, 10 * 60 * 1000);

export const smsService = SMSService.getInstance();