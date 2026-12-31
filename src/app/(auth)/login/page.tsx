import { LoginForm } from "@/features/auth/components/login-form";
import { Brand } from "@/shared/ui/brand";
import { CargoScene } from "@/shared/ui/cargo-scene";
import { Ribbon } from "@/shared/ui/ribbon";
import { LockKeyhole } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="signin">
      <div className="signin-cover">
        <Brand />
        <Ribbon />
        <CargoScene />
        <div>
          <p className="eyebrow">Управление запасами</p>
          <h1>
            Весь склад
            <br />
            под контролем<span>.</span>
          </h1>
          <p className="max-w-sm text-white/80">
            Товары, поставки и продажи в одном рабочем пространстве.
          </p>
        </div>
      </div>
      <div className="signin-panel">
        <div className="w-full max-w-sm">
          <LockKeyhole className="mb-6 text-primary" size={30} />
          <h2 className="section-title">Вход в систему</h2>
          <p className="mb-8 mt-2 text-muted">Введите логин и пароль</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
