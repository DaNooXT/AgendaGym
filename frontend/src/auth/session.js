// Sessão simulada no front-end (o backend ainda não expõe autenticação).
// Quando a API existir, troque `authenticate` por uma chamada real (fetch/axios).

const KEY = "agendagym:session";
const REMEMBER = "agendagym:remember";

export const DEMO_USERS = {
  aluno: { id: "2025310052", senha: "aluno123", nome: "Jaykson Gostoso", role: "aluno", redirect: "/aluno/dashboard" },
  professor: { id: "marcos@escola.edu.br", senha: "prof123", nome: "Prof. Marcos Oliveira", role: "professor", redirect: "/professor/dashboard" },
};

const safe = (fn, fallback = null) => {
  try { return fn(); } catch { return fallback; }
};

export function authenticate({ role, id, senha }) {
  // Simula latência de rede para exibir o estado de carregamento.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = DEMO_USERS[role];
      const same = user && user.id.toLowerCase() === id.trim().toLowerCase();
      if (!same) return reject({ field: "id", message: role === "aluno" ? "Não encontramos essa matrícula. Confira os 10 dígitos." : "Não encontramos esse e-mail institucional." });
      if (user.senha !== senha) return reject({ field: "senha", message: "Senha incorreta. Tente novamente ou use “Esqueci minha senha”." });
      safe(() => sessionStorage.setItem(KEY, JSON.stringify({ role: user.role, nome: user.nome })));
      resolve(user);
    }, 900);
  });
}

export function logout() {
  safe(() => sessionStorage.removeItem(KEY));
}

export function getRemembered() {
  return safe(() => JSON.parse(localStorage.getItem(REMEMBER)), null);
}
export function setRemembered(value) {
  safe(() => (value ? localStorage.setItem(REMEMBER, JSON.stringify(value)) : localStorage.removeItem(REMEMBER)));
}
