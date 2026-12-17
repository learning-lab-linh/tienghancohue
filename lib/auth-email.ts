const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const minLoginPasswordLength = 6;

export function isValidLoginEmail(email: string) {
  return emailPattern.test(email.trim());
}

export function passwordsMatch(password: string, confirm: string) {
  return password === confirm;
}

export function canSubmitEmailAuth(email: string, password: string, confirm = "", registering = false) {
  if (!isValidLoginEmail(email) || password.length < minLoginPasswordLength) return false;
  if (registering && !passwordsMatch(password, confirm)) return false;
  return true;
}

export function authEmailMessage(code: string) {
  switch (code) {
    case "auth/invalid-email":
      return "Email không hợp lệ.";
    case "auth/missing-password":
    case "auth/weak-password":
      return "Mật khẩu cần ít nhất 6 ký tự.";
    case "auth/email-already-in-use":
      return "Email này đã có tài khoản. Đăng nhập nhé.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email hoặc mật khẩu chưa đúng.";
    case "auth/too-many-requests":
      return "Thử quá nhiều lần. Đợi một lát nhé.";
    case "auth/network-request-failed":
      return "Mất kết nối. Kiểm tra mạng rồi thử lại.";
    case "auth/operation-not-allowed":
      return "Đăng nhập email chưa được bật trên Firebase.";
    default:
      return "Không đăng nhập được. Thử lại nhé.";
  }
}
