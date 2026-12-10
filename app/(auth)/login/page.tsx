import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Masuk - Codexa",
  description: "Masuk ke akun Codexa untuk melanjutkan belajar.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
