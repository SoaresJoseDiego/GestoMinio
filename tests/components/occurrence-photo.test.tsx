import { fireEvent, render, screen } from "@testing-library/react";
import { OccurrenceDetailsCard } from "@/components/occurrences/occurrence-details-card";
import type { OccurrenceDetailData } from "@/lib/occurrences/types";

const OCCURRENCE: OccurrenceDetailData = {
  number: 1042, title: "Vazamento", description: "<script>alert(1)</script>\nSegunda linha",
  category: "limpeza", location: "Garagem", status: "aberta", createdAt: "2026-10-25T12:00:00Z",
  hasPhoto: true, authorName: "Ana Souza", statusChangedAt: null,
};

test("falha na foto mostra o aviso e mantém os demais dados", () => {
  render(<OccurrenceDetailsCard occurrence={OCCURRENCE} photoSrc="/foto" />);
  fireEvent.error(screen.getByRole("img", { name: /Foto enviada/ }));
  expect(screen.getByText("Não foi possível carregar a foto.")).toBeInTheDocument();
  expect(screen.getByText("Ana Souza")).toBeInTheDocument();
});

test("sem foto, a área não aparece; código é texto comum; sem data de mudança", () => {
  render(<OccurrenceDetailsCard occurrence={{ ...OCCURRENCE, hasPhoto: false }} photoSrc="/foto" />);
  expect(screen.queryByRole("img", { name: /Foto/ })).not.toBeInTheDocument();
  expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toBeInTheDocument();
  expect(screen.queryByText("Status alterado em")).not.toBeInTheDocument();
});
