const crypto = require('crypto');

class CryptoUtil {
  static encrypt(plainText, key) {
    const cipher = crypto.createCipher('aes-256-cbc', key);
    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  static decrypt(encryptedText, key) {
    const decipher = crypto.createDecipher('aes-256-cbc', key);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  static verifySignature(timestamp, nonce, body, appSecret, signature) {
    const content = timestamp + nonce + appSecret + body;
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    return hash === signature;
  }

  static generateSignature(timestamp, nonce, body, appSecret) {
    const content = timestamp + nonce + appSecret + body;
    return crypto.createHash('sha256').update(content).digest('hex');
  }
}

module.exports = CryptoUtil;
