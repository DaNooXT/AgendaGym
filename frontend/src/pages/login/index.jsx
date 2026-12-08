import { Link } from "react-router-dom";
import LoginSection from "../../components/auth/LoginSection";

/** Página /login — mesma seção de login do final da apresentação, em tela própria. */
export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-[#0D1117] text-white">
      <a href="#login" className="skip-link">Pular para o formulário de login</a>
      <main>
        <LoginSection
          headingAs="h1"
          footer={
            <p className="mt-5 text-center text-sm">
              <Link to="/" className="inline-flex items-center min-h-11 text-[#9AA8B8] hover:text-white underline underline-offset-4">← Conhecer o AgendaGym</Link>
            </p>
          }
        />
      </main>
    </div>
  );
}
