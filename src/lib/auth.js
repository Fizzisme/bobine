import { userRepository } from "./db";
const norm = (email) => email.trim().toLowerCase();
const toAuthUser = (u) => ({ email: u.email, name: u.username });
export function authenticate(email, password) {
    const user = userRepository.findByEmail(norm(email));
    return user && user.password === password ? toAuthUser(user) : null;
}
export function registerAccount(name, email, password) {
    const e = norm(email);
    if (!name.trim())
        return { error: "Vui lòng nhập tên của bạn." };
    if (!/^\S+@\S+\.\S+$/.test(e))
        return { error: "Email chưa đúng định dạng." };
    if (password.length < 8)
        return { error: "Mật khẩu cần ít nhất 8 ký tự." };
    if (userRepository.findByEmail(e))
        return { error: "Email này đã được đăng ký." };
    try {
        return { user: toAuthUser(userRepository.create({ email: e, password, username: name.trim() })) };
    }
    catch {
        return { error: "Không lưu được tài khoản trên trình duyệt này." };
    }
}
