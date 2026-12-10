import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Daftar - Codexa",
  description: "Buat akun Codexa untuk mulai belajar programming.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
