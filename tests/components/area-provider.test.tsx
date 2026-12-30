import { useMutation } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AreaProvider } from "@/components/area-provider";
import { ActionError } from "@/lib/action-result";

function Sender({ error }: { error: Error }) {
  const send = useMutation({ mutationFn: () => Promise.reject(error) });
  return (
    <>
      <button onClick={() => send.mutate()}>Enviar</button>
      {send.isError && <p>Não enviado</p>}
    </>
  );
}

const setup = (error: Error) => render(<AreaProvider entryPath="/"><Sender error={error} /></AreaProvider>);

test("sem internet, o envio falha na hora em vez de ficar esperando", async () => {
  jest.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  window.dispatchEvent(new Event("offline"));
  setup(new TypeError("Failed to fetch"));
  await userEvent.click(screen.getByText("Enviar"));
  expect(await screen.findByText("Não enviado")).toBeInTheDocument();
  window.dispatchEvent(new Event("online"));
});

test("envio sem sessão avisa antes de sair da tela", async () => {
  setup(new ActionError({ ok: false, code: "unauthenticated", message: "" }));
  await userEvent.click(screen.getByText("Enviar"));
  expect(await screen.findByText("Sua sessão terminou")).toBeInTheDocument();
});
