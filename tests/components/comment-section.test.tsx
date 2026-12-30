import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CommentSection } from "@/components/occurrences/comment-section";
import type { CommentData } from "@/lib/occurrences/types";

const createComment = jest.fn();
const fetchMock = jest.fn();
let stored: CommentData[] = [];

const comment = (id: number, values: Partial<CommentData> = {}): CommentData => ({
  id, body: `Texto ${id}`, authorName: "Ana", isStaff: false, createdAt: "2026-12-30T12:00:00Z", ...values,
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

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <CommentSection viewer={{ area: "morador", id: 1 }} number={1042} createComment={createComment} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}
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
