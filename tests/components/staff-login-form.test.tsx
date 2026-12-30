import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { signIn } from "@/app/login/actions/sign-in";
import { StaffLoginForm } from "@/app/login/_components/staff-login-form";

jest.mock("@/app/login/actions/sign-in", () => ({ signIn: jest.fn() }));
const signInMock = jest.mocked(signIn);

async function submit(email: string, password: string) {
  const user = userEvent.setup();
  render(<StaffLoginForm nextPath="/dashboard" />);
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password) await user.type(screen.getByLabelText("Senha"), password);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

beforeEach(() => signInMock.mockReset());

test("campos vazios mostram o erro e nada é enviado", async () => {
  await submit("", "");
  expect(await screen.findByText("Informe o email.")).toBeInTheDocument();
  expect(screen.getByText("Informe a senha.")).toBeInTheDocument();
  expect(signInMock).not.toHaveBeenCalled();
});

test("credencial recusada mostra a mensagem genérica e mantém o email", async () => {
  signInMock.mockResolvedValue({ ok: false, code: "validation", message: "Email ou senha inválidos." });
  await submit("equipe@exemplo.com", "errada");
  expect(await screen.findByText("Email ou senha inválidos.")).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveValue("equipe@exemplo.com");
  expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
});

test("falha de conexão avisa e permite tentar de novo", async () => {
  signInMock.mockRejectedValue(new TypeError("Failed to fetch"));
  await submit("equipe@exemplo.com", "senha");
  expect(await screen.findByText(/Verifique sua conexão/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
});
