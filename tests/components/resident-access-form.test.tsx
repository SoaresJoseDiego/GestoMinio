import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResidentAccessForm } from "@/app/_components/resident-access-form";
import { enterAsResident } from "@/app/actions/enter-as-resident";
import { emailSchema } from "@/lib/schemas/access";

jest.mock("@/app/actions/enter-as-resident", () => ({ enterAsResident: jest.fn() }));

test("normaliza o email", () => {
  expect(emailSchema.parse("  ANA@Exemplo.com ")).toBe("ana@exemplo.com");
});

test.each([
  ["vazio", "", "Informe o email."],
  ["inválido", "ana@", "Informe um email válido."],
])("email %s mostra o erro junto ao campo", async (_name, value, message) => {
  const user = userEvent.setup();
  render(<ResidentAccessForm nextPath="/ocorrencias" />);
  const input = screen.getByLabelText("Email");
  if (value) await user.type(input, value);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(input).toHaveAccessibleDescription(message);
  expect(input).toHaveValue(value);
});

test("acesso negado mostra a mensagem e mantém o email", async () => {
  jest.mocked(enterAsResident).mockResolvedValue({
    ok: false,
    code: "validation",
    message: "Não foi possível entrar com este email.",
  });
  const user = userEvent.setup();
  render(<ResidentAccessForm nextPath="/ocorrencias" />);
  await user.type(screen.getByLabelText("Email"), "ana@exemplo.com");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByText("Não foi possível entrar com este email.")).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveValue("ana@exemplo.com");
  expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
});
