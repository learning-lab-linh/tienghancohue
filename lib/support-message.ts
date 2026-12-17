export const supportMessageMaxLength = 2000;

export function supportMessageError(message: string) {
  const length = message.trim().length;
  if (length === 0) return "Hãy nhập nội dung cần hỗ trợ.";
  if (length < 10) return "Nội dung cần ít nhất 10 ký tự.";
  if (length > supportMessageMaxLength) return "Nội dung không được vượt quá 2.000 ký tự.";
  return null;
}
