import { Check } from "lucide-react";

type Props = {
  step: number;
};

const steps = ["Что пришло", "Расходы", "Проверка"];

export function ReceiptSteps({ step }: Props) {
  return (
    <div className="rounded-card bg-white p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-bold text-primary">Шаг {step} из 3</p>

        <p className="text-sm text-muted">{steps[step - 1]}</p>
      </div>

      <div className="flex items-start">
        {steps.map((title, index) => {
          const number = index + 1;

          const isActive = step === number;
          const isCompleted = step > number;

          return (
            <div
              key={title}
              className="relative flex flex-1 flex-col items-center"
            >
              {index !== steps.length - 1 && (
                <div
                  className={`absolute top-5 left-1/2 h-1 w-full ${
                    isCompleted ? "bg-primary" : "bg-slate-100"
                  }`}
                />
              )}

              <div
                aria-current={isActive ? "step" : undefined}
                className={`relative z-10 flex size-11 items-center justify-center rounded-full font-bold transition ${
                  isActive || isCompleted
                    ? "bg-primary text-white"
                    : "bg-background text-muted"
                }`}
              >
                {isCompleted ? <Check size={22} /> : number}
              </div>

              <p
                className={`mt-3 text-center text-xs font-semibold sm:text-base ${
                  isActive || isCompleted ? "text-primary" : "text-muted"
                }`}
              >
                {title}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
