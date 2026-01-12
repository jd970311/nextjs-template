import bcrypt from 'bcryptjs';
export const hashPassword = async (password: string) => {
  const salt = await bcrypt.genSalt(10); // 异步生成盐值
  const hash = await bcrypt.hash(password, salt); // 异步加密密码
  return hash;
};

export const comparePassword = async (password: string, hashedPassword: string) => {
  return await bcrypt.compare(password, hashedPassword);
};