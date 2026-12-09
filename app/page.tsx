import { login } from "./actions";
export default async function Home({searchParams}: {searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  const configured = !!process.env.SUPABASE_URL;
  return <main className="center">
    <section className="sheet"><h1>Acceso al comercio</h1>
      <p>Crea un cobro, compártelo por WhatsApp y recibe la confirmación del pago.</p>
      {error && <p role="alert">No pudimos iniciar sesión. Revisa tu correo y contraseña.</p>}
      {!configured ? <p>El acceso estará disponible cuando se configure el comercio.</p> :
      <form action={login}>
        <label>Correo<input required type="email" name="email" autoComplete="username"/></label>
        <label>Contraseña<input required type="password" name="password" autoComplete="current-password"/></label>
        <button>Entrar al panel</button>
      </form>}
    </section>
  </main>;
}
