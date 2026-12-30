import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResidentAccessForm } from "@/app/_components/resident-access-form";
import { emailSchema } from "@/lib/schemas/access";

test("normaliza o email", () => {
  expect(emailSchema.parse("  ANA@Exemplo.com ")).toBe("ana@exemplo.com");
});

test.each([
  ["vazio", "", "Informe o email."],
  ["inválido", "ana@", "Informe um email válido."],
])("email %s mostra o erro junto ao campo", async (_name, value, message) => {
  const user = userEvent.setup();
  render(<ResidentAccessForm />);
  const input = screen.getByLabelText("Email");
  if (value) await user.type(input, value);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(input).toHaveAccessibleDescription(message);
  expect(input).toHaveValue(value);
});
