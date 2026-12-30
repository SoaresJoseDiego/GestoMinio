import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OccurrenceForm } from "@/components/occurrences/occurrence-form";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const requestPhotoUpload = jest.fn();
const createOccurrence = jest.fn();
const fetchMock = jest.fn();

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
  Element.prototype.hasPointerCapture = jest.fn(() => false);
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  URL.createObjectURL = jest.fn(() => "blob:foto");
  URL.revokeObjectURL = jest.fn();
  AbortSignal.timeout = jest.fn(() => new AbortController().signal);
  Object.defineProperty(globalThis, "crypto", { value: { randomUUID: () => "uuid-do-envio" } });
  global.fetch = fetchMock;
});
beforeEach(() => jest.resetAllMocks());

function setup() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OccurrenceForm actions={{ requestPhotoUpload, createOccurrence }} listPath="/ocorrencias" visibilityNotice="Visível a todos." />
    </QueryClientProvider>,
  );
  return userEvent.setup({ applyAccept: false });
}

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Título"), "Vazamento");
  await user.type(screen.getByLabelText("Descrição"), "Goteira na garagem");
  await user.type(screen.getByLabelText("Local"), "Garagem");
  screen.getByLabelText("Categoria").focus();
  await user.keyboard("{Enter}");
  await user.click(await screen.findByRole("option", { name: "Limpeza" }));
}
const send = () => screen.getByRole("button", { name: "Abrir ocorrência" });
const photo = (type = "image/png") => new File(["x"], "foto", { type });

test("campos inválidos mostram o erro e nada é enviado", async () => {
  const user = setup();
  await user.click(send());
  expect(await screen.findByText("Escolha uma categoria.")).toBeInTheDocument();
  expect(screen.getByText(/título de 5 a 100/)).toBeInTheDocument();
  expect(createOccurrence).not.toHaveBeenCalled();
});

test("duplo clique envia uma vez e o formulário é limpo", async () => {
  createOccurrence.mockResolvedValue({ ok: true, data: { number: 1042 } });
  const user = setup();
  await fill(user);
  await user.dblClick(send());
  await waitFor(() => expect(screen.getByLabelText("Título")).toHaveValue(""));
  expect(createOccurrence).toHaveBeenCalledTimes(1);
  expect(createOccurrence.mock.calls[0][0]).toMatchObject({ category: "limpeza", photoId: null });
  expect(push).toHaveBeenCalledWith("/ocorrencias/1042");
});

test("falha no envio da foto mantém os dados e permite enviar sem ela", async () => {
  requestPhotoUpload.mockResolvedValue({ ok: true, data: { photoId: "p1", uploadUrl: "https://x/y" } });
  fetchMock.mockRejectedValue(new TypeError("falhou"));
  createOccurrence.mockResolvedValue({ ok: true, data: { number: 1042 } });
  const user = setup();
  await fill(user);
  await user.upload(screen.getByLabelText("Foto (opcional)"), photo());
  await user.click(send());
  expect(await screen.findByText(/Não foi possível enviar a foto/)).toBeInTheDocument();
  expect(createOccurrence).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Título")).toHaveValue("Vazamento");
  await user.click(screen.getByRole("button", { name: "Remover foto" }));
  await user.click(send());
  await waitFor(() => expect(createOccurrence).toHaveBeenCalledWith(expect.objectContaining({ photoId: null })));
});

test("tentar de novo repete o mesmo envio sem reenviar a foto", async () => {
  requestPhotoUpload.mockResolvedValue({ ok: true, data: { photoId: "p1", uploadUrl: "https://x/y" } });
  fetchMock.mockResolvedValue({ ok: true });
  createOccurrence.mockRejectedValueOnce(new TypeError("falhou")).mockResolvedValue({ ok: true, data: { number: 1 } });
  const user = setup();
  await fill(user);
  await user.upload(screen.getByLabelText("Foto (opcional)"), photo());
  await user.click(send());
  expect(await screen.findByText(/Verifique sua conexão/)).toBeInTheDocument();
  await user.click(send());
  await waitFor(() => expect(createOccurrence).toHaveBeenCalledTimes(2));
  expect(createOccurrence.mock.calls[1]).toEqual(createOccurrence.mock.calls[0]);
  expect(requestPhotoUpload).toHaveBeenCalledTimes(1);
});

test("foto HEIC é recusada na escolha", async () => {
  const user = setup();
  await user.upload(screen.getByLabelText("Foto (opcional)"), photo("image/heic"));
  expect(await screen.findByText(/Formato não aceito/)).toBeInTheDocument();
  expect(screen.queryByAltText("Prévia da foto escolhida")).not.toBeInTheDocument();
});
