import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-5">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold">
            Склад
            <span className="text-primary">
              {" "}Контроль
            </span>
          </h1>

          <p className="mt-3 text-muted">
            Управление складом и продажами
          </p>
        </div>

        <div className="rounded-card bg-white p-6 shadow-sm sm:p-9">
          <h2 className="mb-2 text-2xl font-bold">
            Вход в систему
          </h2>

          <p className="mb-7 text-muted">
            Введите логин и пароль
          </p>

          <LoginForm />
        </div>
      </div>
    </main>
  );
}