import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPhone, formatUnit } from "@/lib/formatters";
import type { AuthorContact } from "@/lib/occurrences/types";

type AuthorContactCardProps = { name: string; contact: AuthorContact };

/** Contato do morador que abriu a ocorrência. Só existe na área da equipe. */
export function AuthorContactCard({ name, contact }: AuthorContactCardProps) {
  const linkClassName = "text-primary underline underline-offset-4 wrap-anywhere";

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Contato do morador</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="font-medium wrap-anywhere">{name}</p>
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-muted-foreground">Torre / Apartamento</dt>
            <dd>{formatUnit(contact.tower, contact.apartment)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd>
              <a href={`mailto:${contact.email}`} className={linkClassName}>
                {contact.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Telefone</dt>
            <dd>
              <a href={`tel:+55${contact.phone}`} className={linkClassName}>
                {formatPhone(contact.phone)}
              </a>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
