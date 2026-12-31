import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CommentSection } from "@/components/occurrences/comment-section";
import type { OccurrenceStatus } from "@/lib/occurrences/constants";
import type { CommentData } from "@/lib/occurrences/types";

jest.mock("sonner", () => ({ toast: { success: jest.fn() } }));

const createComment = jest.fn();
const deleteComment = jest.fn();
const fetchMock = jest.fn();
let stored: CommentData[] = [];

const comment = (id: number, values: Partial<CommentData> = {}): CommentData => ({
  id, body: `Texto ${id}`, authorName: "Ana", isStaff: false, isOwn: false, createdAt: "2026-12-30T12:00:00Z", ...values,
});

beforeAll(() => {
  let count = 0;
  Object.defineProperty(globalThis, "crypto", { value: { randomUUID: () => `envio-${++count}` } });
  global.fetch = fetchMock;
});
beforeEach(() => {
  jest.resetAllMocks();
  stored = [];
  fetchMock.mockImplementation(async () => ({ ok: true, json: async () => stored }));
});

function renderSection(initialStatus: OccurrenceStatus = "aberta") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const section = (status: OccurrenceStatus) => (
    <QueryClientProvider client={client}>
      <CommentSection
        viewer={{ area: "morador", id: 1 }}
        number={1042}
        status={status}
        createComment={createComment}
        deleteComment={deleteComment}
      />
    </QueryClientProvider>
  );
  const { rerender } = render(section(initialStatus));
  return {
    user: userEvent.setup(),
    setStatus: (status: OccurrenceStatus) => rerender(section(status)),
  };
}
const setup = () => renderSection().user;
const field = () => screen.getByLabelText("Novo comentário");
const send = () => screen.getByRole("button", { name: "Comentar" });

test("sem comentários, convida a escrever o primeiro", async () => {
  setup();
  expect(await screen.findByText(/Escreva o primeiro/)).toBeInTheDocument();
});

test("mantém a ordem, destaca a equipe e mostra código como texto", async () => {
  stored = [comment(1, { body: "<b>oi</b>" }), comment(2, { authorName: "Equipe do condomínio", isStaff: true })];
  setup();
  const items = await screen.findAllByRole("listitem");
  expect(within(items[0]).getByText("<b>oi</b>")).toBeInTheDocument();
  expect(within(items[1]).getByText("Equipe do condomínio")).toHaveAttribute("data-slot", "badge");
});

test("só espaços não é enviado", async () => {
  const user = setup();
  await user.type(field(), "   ");
  await user.click(send());
  expect(await screen.findByText(/1 a 1.000 caracteres/)).toBeInTheDocument();
  expect(createComment).not.toHaveBeenCalled();
});

test("duplo clique publica uma vez, mostra no fim e limpa o texto", async () => {
  stored = [comment(1)];
  createComment.mockImplementation(async ({ body }) => {
    const data = comment(2, { body });
    stored = [...stored, data];
    return { ok: true, data };
  });
  const user = setup();
  await screen.findByText("Texto 1");
  await user.type(field(), " Novo aviso ");
  await user.dblClick(send());
  await waitFor(() => expect(field()).toHaveValue(""));
  expect(createComment).toHaveBeenCalledTimes(1);
  expect(createComment.mock.calls[0][0]).toMatchObject({ body: "Novo aviso", occurrenceNumber: 1042 });
  expect(screen.getAllByRole("listitem").at(-1)).toHaveTextContent("Novo aviso");
});

test("falha mantém o texto, não publica e repetir usa o mesmo envio", async () => {
  createComment.mockRejectedValue(new TypeError("falhou"));
  const user = setup();
  await screen.findByText(/Escreva o primeiro/);
  await user.type(field(), "Aviso");
  await user.click(send());
  expect(await screen.findByText(/não foi publicado/)).toBeInTheDocument();
  expect(field()).toHaveValue("Aviso");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  await user.click(send());
  await waitFor(() => expect(createComment).toHaveBeenCalledTimes(2));
  expect(createComment.mock.calls[1]).toEqual(createComment.mock.calls[0]);
});

test("falha ao carregar não impede escrever", async () => {
  fetchMock.mockResolvedValue({ ok: false, status: 500 });
  setup();
  expect(await screen.findByText("Não foi possível carregar os comentários")).toBeInTheDocument();
  expect(field()).toBeEnabled();
});

describe("exclusão", () => {
  const CLOSED_NOTE = "Comentários não podem ser excluídos depois que a ocorrência é encerrada.";
  const trash = () => screen.findByRole("button", { name: /Excluir comentário de/ });
  // Durante o envio, o nome inclui o indicador de carregamento.
  const confirm = () => screen.getByRole("button", { name: /Excluir$/ });
  const title = () => screen.getByRole("heading", { name: "Comentários" });

  test("a opção aparece só nos próprios, inclusive entre os da equipe", async () => {
    stored = [comment(1), comment(2, { isOwn: true }), comment(3, { isStaff: true })];
    setup();
    const items = await screen.findAllByRole("listitem");
    expect(items.map((item) => within(item).queryAllByRole("button").length)).toEqual([0, 1, 0]);
  });

  test("Voltar não exclui e devolve o foco ao botão", async () => {
    stored = [comment(1, { isOwn: true })];
    const user = setup();
    await user.click(await trash());
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Você não poderá recuperá-lo.");
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(deleteComment).not.toHaveBeenCalled();
    expect(screen.getByText("Texto 1")).toBeInTheDocument();
    await waitFor(async () => expect(await trash()).toHaveFocus());
  });

  test("duplo clique exclui uma vez, preserva o rascunho e leva o foco ao título", async () => {
    stored = [comment(1, { isOwn: true })];
    deleteComment.mockImplementation(async () => {
      stored = [];
      return { ok: true, data: undefined };
    });
    const user = setup();
    await user.type(field(), "Rascunho");
    await user.click(await trash());
    await user.dblClick(confirm());
    expect(await screen.findByText(/Escreva o primeiro/)).toBeInTheDocument();
    expect(deleteComment).toHaveBeenCalledTimes(1);
    expect(deleteComment).toHaveBeenCalledWith({ commentId: 1, occurrenceNumber: 1042 });
    expect(field()).toHaveValue("Rascunho");
    await waitFor(() => expect(title()).toHaveFocus());
  });

  test("durante a exclusão, o diálogo não fecha e o comentário continua visível", async () => {
    stored = [comment(1, { isOwn: true })];
    deleteComment.mockReturnValue(new Promise(() => {}));
    const user = setup();
    await user.click(await trash());
    await user.click(confirm());
    await waitFor(() => expect(confirm()).toBeDisabled());
    expect(screen.getByRole("button", { name: "Voltar" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Texto 1")).toBeInTheDocument();
  });

  test("falha mostra o erro no diálogo, mantém o comentário e permite repetir", async () => {
    stored = [comment(1, { isOwn: true })];
    deleteComment.mockRejectedValue(new TypeError("falhou"));
    const user = setup();
    await user.click(await trash());
    await user.click(confirm());
    expect(await screen.findByText(/não foi excluído/)).toBeInTheDocument();
    expect(screen.getByText("Texto 1")).toBeInTheDocument();
    await user.click(confirm());
    await waitFor(() => expect(deleteComment).toHaveBeenCalledTimes(2));
  });

  test("encerrada com o diálogo aberto: mostra o motivo e retira a opção", async () => {
    stored = [comment(1, { isOwn: true })];
    deleteComment.mockResolvedValue({ ok: false, code: "conflict", message: CLOSED_NOTE });
    const { user, setStatus } = renderSection();
    await user.click(await trash());
    await user.click(confirm());
    const dialog = screen.getByRole("alertdialog");
    expect(await within(dialog).findByText(/depois que a ocorrência é encerrada/)).toBeInTheDocument();
    setStatus("resolvida");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /Excluir comentário/ })).not.toBeInTheDocument();
    expect(screen.getByText("Texto 1")).toBeInTheDocument();
    await waitFor(() => expect(title()).toHaveFocus());
  });

  test("sessão encerrada fecha o diálogo sem refazer as leituras", async () => {
    stored = [comment(1, { isOwn: true })];
    deleteComment.mockResolvedValue({ ok: false, code: "unauthenticated", message: "Fim" });
    const user = setup();
    await user.click(await trash());
    await user.click(confirm());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Texto 1")).toBeInTheDocument();
  });

  test.each(["resolvida", "cancelada"] as const)("%s explica uma vez a quem comentou", async (status) => {
    stored = [comment(1, { isOwn: true }), comment(2, { isOwn: true })];
    const { setStatus } = renderSection(status);
    expect(await screen.findAllByText(CLOSED_NOTE)).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /Excluir comentário/ })).not.toBeInTheDocument();
    setStatus("em_andamento");
    expect(screen.getAllByRole("button", { name: /Excluir comentário/ })).toHaveLength(2);
    expect(screen.queryByText(CLOSED_NOTE)).not.toBeInTheDocument();
  });

  test("encerrada sem comentário próprio não mostra a explicação", async () => {
    stored = [comment(1)];
    renderSection("resolvida");
    await screen.findByText("Texto 1");
    expect(screen.queryByText(CLOSED_NOTE)).not.toBeInTheDocument();
  });
});
