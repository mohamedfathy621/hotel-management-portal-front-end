import type { Answer } from "../Models/Forms";
import { formatAnswer } from "../Logic/format";
import { colors } from "../color";

/** Question / answer pairs of a submission. */
function AnswerList({ answers }: { answers: Answer[] }) {
  return (
    <dl className="flex flex-col gap-4">
      {[...answers]
        .sort((a, b) => (a.question?.position ?? 0) - (b.question?.position ?? 0))
        .map((answer) => (
          <div key={answer.id} className="flex flex-col gap-1">
            <dt className={`text-sm font-semibold ${colors.form.sectionTitle}`}>{answer.question?.label ?? answer.questionId}</dt>
            <dd className="text-sm">{formatAnswer(answer.question, answer.value)}</dd>
          </div>
        ))}
    </dl>
  );
}
export default AnswerList;
