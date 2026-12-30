import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResidentFormDialog } from "@/app/dashboard/moradores/_components/resident-form-dialog";
import { useResidentMutations } from "@/app/dashboard/moradores/_components/use-resident-mutations";
import { saveResidentAction, setResidentActiveAction } from "@/app/dashboard/moradores/actions/residents";

jest.mock("@/app/dashboard/moradores/actions/residents", () => ({
  saveResidentAction: jest.fn(),
  setResidentActiveAction: jest.fn(),
}));
const saveMock = jest.mocked(saveResidentAction);
const setActiveMock = jest.mocked(setResidentActiveAction);
const handleClose = jest.fn();

function Harness() {
  return <ResidentFormDialog resident={null} mutations={useResidentMutations("s1")} onClose={handleClose} />;
}

async function fillAndSave(clicks = 1) {
  const user = userEvent.setup();
  render(<QueryClientProvider client={new QueryClient()}><Harness /></QueryClientProvider>);
  await user.type(screen.getByLabelText("Nome completo"), "Ana Souza");
  await user.type(screen.getByLabelText("Email"), "ana@exemplo.com");
  await user.type(screen.getByLabelText("Torre"), "A");
  await user.type(screen.getByLabelText("Apartamento"), "101");
  await user.type(screen.getByLabelText("Telefone com DDD"), "11999998888");
  const saveButton = screen.getByRole("button", { name: "Salvar" });
  await (clicks === 2 ? user.dblClick(saveButton) : user.click(saveButton));
  return user;
}

beforeEach(() => jest.clearAllMocks());

test("falha ao salvar avisa e mantém os dados", async () => {
  saveMock.mockRejectedValue(new TypeError("Failed to fetch"));
  await fillAndSave();
  expect(await screen.findByText(/Verifique sua conexão/)).toBeInTheDocument();
  expect(screen.getByLabelText("Nome completo")).toHaveValue("Ana Souza");
  expect(handleClose).not.toHaveBeenCalled();
});

test("email de morador ativo aponta o campo", async () => {
  saveMock.mockResolvedValue({
    ok: false, code: "validation", message: "Confira", fieldErrors: { email: "Este email já é usado." },
  });
  await fillAndSave();
  expect(await screen.findByText("Este email já é usado.")).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Este email já é usado.");
});

test("email de morador inativo oferece a reativação", async () => {
  saveMock.mockResolvedValue({ ok: true, data: { status: "inactive_exists", reactivatableId: 7 } });
  setActiveMock.mockResolvedValue({ ok: true, data: undefined });
  const user = await fillAndSave();
  await user.click(await screen.findByRole("button", { name: "Reativar cadastro existente" }));
  expect(setActiveMock).toHaveBeenCalledWith(7, true);
  expect(handleClose).toHaveBeenCalled();
});

test("duplo clique envia uma única vez", async () => {
  saveMock.mockResolvedValue({ ok: true, data: { status: "saved" } });
  await fillAndSave(2);
  await waitFor(() => expect(handleClose).toHaveBeenCalledTimes(1));
  expect(saveMock).toHaveBeenCalledTimes(1);
});
