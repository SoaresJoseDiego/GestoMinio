import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { OccurrenceTotals } from "@/app/dashboard/ocorrencias/_components/occurrence-totals";

const fetchMock = jest.fn();
beforeAll(() => { global.fetch = fetchMock; });

function setup(response: object) {
  fetchMock.mockResolvedValue(response);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <OccurrenceTotals staffId="f1" />
    </QueryClientProvider>,
  );
}
const totals = (total: number, inProgress: number, resolvedThisMonth: number) => ({
  ok: true, json: async () => ({ total, inProgress, resolvedThisMonth }),
});
const values = () => screen.getAllByRole("definition").map((value) => value.textContent);

test("mostra cada número no seu cartão", async () => {
  setup(totals(10, 5, 4));
  await screen.findByText("10");
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
    "Total de ocorrências", "Abertas / Em andamento", "Resolvidas (mês)",
  ]);
  expect(values()).toEqual(["10", "5", "4"]);
});

test("sem ocorrências, mostra zero", async () => {
  setup(totals(0, 0, 0));
  expect(await screen.findAllByText("0")).toHaveLength(3);
});

test("em falha, avisa que está indisponível e nunca mostra zero", async () => {
  setup({ ok: false, status: 500 });
  expect(await screen.findAllByText("Indisponível")).toHaveLength(3);
  expect(screen.queryByText("0")).not.toBeInTheDocument();
});
