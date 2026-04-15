class ResponseUtil {
  static success(data = null, message = '操作成功') {
    return {
      code: 0,
      message: message,
      data: data,
      timestamp: Date.now()
    };
  }

  static error(message = '操作失败', code = -1, data = null) {
    return {
      code: code,
      message: message,
      data: data,
      timestamp: Date.now()
    };
  }

  static challenge(challenge) {
    return {
      challenge: challenge
    };
  }
}

module.exports = ResponseUtil;
