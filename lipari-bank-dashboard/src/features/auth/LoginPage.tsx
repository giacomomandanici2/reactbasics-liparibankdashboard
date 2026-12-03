import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/auth/AuthContext";
import { useForm } from "react-hook-form";

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<LoginFormValues>({ mode: "onChange" });

  // login sfruttando thunk
  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data.email, data.password);
      const from = (location.state as any)?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } catch {
      return;
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
      }}
    >
      <form
        style={{
          backgroundColor: "var(--bg-elevated)",
          color: "var(--text)",
          border: "1px solid var(--border)",
          padding: "50px",
          borderRadius: "5px",
        }}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            {...register("email", {
              required: "Email obbligatoria",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Email non valida" },
            })}
            placeholder="mario@test.it"
          />
          <div>
            {errors.email && (
              <span
                style={{ color: "var(--danger)", fontSize: "14px" }}
                className="error"
              >
                {errors.email.message}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            {...register("password", {
              required: "Password obbligatoria",
              minLength: { value: 6, message: "Almeno 6 caratteri" },
            })}
          />
          {errors.password && (
            <span
              style={{ color: "var(--danger)", fontSize: "14px" }}
              className="error"
            >
              {errors.password.message}
            </span>
          )}
        </div>

        <button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting ? "Accesso..." : "Login"}
        </button>
      </form>
    </div>
  );
}
