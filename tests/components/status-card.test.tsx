import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatusCard } from "@/app/dashboard/ocorrencias/[codigo]/_components/status-card";
import { occurrenceKeys, type Viewer } from "@/lib/occurrences/query-keys";

const changeStatus = jest.fn();
jest.mock("@/app/dashboard/ocorrencias/[codigo]/actions/status", () => ({
  changeStatusAction: (input: unknown) => changeStatus(input),
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
  Element.prototype.hasPointerCapture = jest.fn(() => false);
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
});
beforeEach(() => jest.resetAllMocks());

const viewer: Viewer = { area: "equipe", id: "f1" };

function setup() {
  const client = new QueryClient();
  client.setQueryData(occurrenceKeys.detail(viewer, 1042), { status: "aberta", statusVersion: 3 });
  render(
    <QueryClientProvider client={client}>
      <StatusCard viewer={viewer} number={1042} status="aberta" statusVersion={3} />
    </QueryClientProvider>,
  );
  return { client, user: userEvent.setup() };
}

async function choose(user: ReturnType<typeof userEvent.setup>, name: string) {
  screen.getByLabelText("Novo status").focus();
  await user.keyboard("{Enter}");
  await user.click(await screen.findByRole("option", { name }));
}
const save = () => screen.getByRole("button", { name: "Salvar status" });

test("sem escolha, pede o novo status", async () => {
  const { user } = setup();
  await user.click(save());
  expect(await screen.findByText("Escolha o novo status.")).toBeInTheDocument();
  expect(changeStatus).not.toHaveBeenCalled();
});

test("não oferece o status atual", async () => {
  const { user } = setup();
  screen.getByLabelText("Novo status").focus();
  await user.keyboard("{Enter}");
  expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual([
    "Em andamento", "Resolvida", "Cancelada",
  ]);
});

test("salva com a versão mostrada e atualiza o detalhe", async () => {
  const data = { status: "em_andamento", statusVersion: 4, statusChangedAt: "2026-12-30T12:00:00Z" };
  changeStatus.mockResolvedValue({ ok: true, data });
  const { client, user } = setup();
  await choose(user, "Em andamento");
  await user.dblClick(save());
  await waitFor(() => expect(client.getQueryData(occurrenceKeys.detail(viewer, 1042))).toEqual(data));
  expect(changeStatus).toHaveBeenCalledTimes(1);
  expect(changeStatus).toHaveBeenCalledWith({ occurrenceNumber: 1042, status: "em_andamento", statusVersion: 3 });
});

test("cancelar só muda depois de confirmar", async () => {
  changeStatus.mockResolvedValue({ ok: true, data: { status: "cancelada", statusVersion: 4, statusChangedAt: null } });
  const { user } = setup();
  await choose(user, "Cancelada");
  await user.click(save());
  await user.click(await screen.findByRole("button", { name: "Voltar" }));
  expect(changeStatus).not.toHaveBeenCalled();
  await user.click(save());
  await user.click(await screen.findByRole("button", { name: "Cancelar ocorrência" }));
  await waitFor(() => expect(changeStatus).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
});

test("conflito avisa e mantém o status anterior", async () => {
  changeStatus.mockResolvedValue({ ok: false, code: "conflict", message: 'O status mudou e agora é "Resolvida".' });
  const { user } = setup();
  await choose(user, "Em andamento");
  await user.click(save());
  expect(await screen.findByText(/agora é "Resolvida"/)).toBeInTheDocument();
  expect(screen.getByText("Aberta")).toBeInTheDocument();
  expect(screen.getByLabelText("Novo status")).toHaveTextContent("Escolha o novo status");
});
