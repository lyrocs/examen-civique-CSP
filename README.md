# examen-civique-CSP

Multiple-choice quiz for the civic exam, built with Next.js. Static app: no backend. The user first chooses between the Carte de résident and Carte de séjour pluriannuelle questionnaires, then runs either a random 40-question quiz or a quiz containing every question from the selected dataset.

## Questions

The Carte de séjour pluriannuelle dataset contains 191 questions in `data/questions.json`, with alternative difficult answers in `data/hard-answers.json`.

The Carte de résident dataset contains 209 questions split by official theme across `data/resident-principles.json`, `data/resident-institutions.json`, `data/resident-rights.json`, `data/resident-history.json`, and `data/resident-society.json`. Every question has one correct answer and three distractors. This questionnaire has one answer level.

Civic reference: [Symbols and founding texts of the French Republic — Élysée](https://www.elysee.fr/la-presidence/les-symboles-de-la-republique-francaise).

Additional references: [Senate elections — Sénat](https://www.senat.fr/connaitre-le-senat/role-et-fonctionnement/mode-delection-des-senateurs.html), [EU citizens' voting rights in France — Service Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F1937), [French departments — Vie publique](https://www.vie-publique.fr/carte/270569-decoupage-administratif-de-la-france-les-departements), and [EU facts and figures — European Union](https://european-union.europa.eu/principles-countries-history/facts-and-figures-european-union_fr).

Rights and duties references: [Civic training — Ministry of the Interior](https://formation-civique.interieur.gouv.fr/fiches-par-thematiques/droits-et-devoirs/), [Constitutional rights — Conseil constitutionnel](https://qpc360.conseil-constitutionnel.fr/bloc-constitutionnalite), and Service Public guidance on [abortion](https://www.service-public.gouv.fr/particuliers/vosdroits/F1551), [divorce without mutual consent](https://www.service-public.gouv.fr/particuliers/vosdroits/F10568), and [bulky waste collection](https://www.service-public.gouv.fr/particuliers/vosdroits/F31954).

Historical references: [Jules Ferry and the school laws — Ministry of Education](https://media.education.gouv.fr/file/journeepatrimoine/36/6/09_ferry_154366.pdf), [Founding European treaties — European Union](https://european-union.europa.eu/principles-countries-history/principles-and-values/founding-agreements_fr), and [The national holiday of 14 July — Élysée](https://www.elysee.fr/la-presidence/la-fete-nationale-du-14-juillet). The school question specifies free public primary education from 1881; the EEC question refers to the Treaty of Rome signed in 1957, which entered into force in 1958.

Practical references: Service Public guidance on [minimum working age](https://www.service-public.gouv.fr/particuliers/vosdroits/F1649), [the SMIC](https://www.service-public.gouv.fr/particuliers/vosdroits/F2300), and [foreign entrepreneurs](https://entreprendre.service-public.gouv.fr/vosdroits/F22494); [registration with France Travail](https://www.francetravail.fr/candidat/vos-droits-et-demarches/vos-demarches-aupres-de-pole-emp/linscription-et-le-rendez-vous-e.html); [the treating physician — Assurance Maladie](https://www.ameli.fr/assure/droits-demarches/principes/choisir-et-declarer-votre-medecin-traitant); and [education principles — Ministry of Education](https://www.education.gouv.fr/les-grands-principes-du-systeme-educatif-9842). Instruction is compulsory from ages 3 to 16; the separate training obligation continues until age 18. France Travail registration is presented as a way to obtain support, not as a legal prerequisite for every job application.

```json
{
  "questions": [
    {
      "id": 1,
      "question": "Quelle est la devise de la République française ?",
      "answers": ["…", "…", "…", "…"],
      "correctAnswer": 1
    }
  ]
}
```

- `answers`: exactly 4 non-empty strings.
- `correctAnswer`: 0-based index of the correct answer (0–3).
- `id`: unique number.
- `data/hard-answers.json` must contain one matching `id` and four answers for every Carte de séjour pluriannuelle question, in the same order.
- The correct answer text must remain at the same index in both difficulty levels.

All files are validated in `lib/questions.ts` at module load, so malformed, missing, reordered, or mismatched answers fail `pnpm build`. Rebuild the app or image after editing a dataset.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm check-types
```

## Docker

`docker-compose.yml` is for Coolify: it only `expose`s port 3000 on the Docker network and publishes nothing on the host, so it can't collide with other services on the server. In Coolify, set the service domain with the container port, e.g. `https://example.com:3000`.

To run locally:

```bash
docker build -t examen-civique-csp .
docker run -p 3000:3000 examen-civique-csp   # http://localhost:3000
```
