import { act, type ComponentProps } from "react"
import { createRoot, type Root } from "react-dom/client"
import { NextIntlClientProvider } from "next-intl"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Header } from "./Header"

const navigation = vi.hoisted(() => ({ pathname: "/events" }))

vi.mock("@/i18n/navigation", () => ({
  Link: (props: ComponentProps<"a">) => <a {...props} />,
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock("@/lib/auth-client", () => ({
  useSession: () => ({ data: null }),
  signOut: vi.fn(),
}))

vi.mock("@/components/brand/BrandLockup", () => ({ default: () => null }))
vi.mock("./LanguageSwitcher", () => ({ default: () => null }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  navigation.pathname = "/events"
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

function renderHeader() {
  root.render(
    <NextIntlClientProvider
      locale="es"
      messages={{
        nav: {
          events: "Eventos",
          artists: "Artistas",
          calendar: "Calendario",
          thisWeek: "Esta semana",
          signIn: "Iniciar sesión",
          createEvent: "Crear evento",
          openMenu: "Abrir menú",
          closeMenu: "Cerrar menú",
        },
      }}
    >
      <Header />
    </NextIntlClientProvider>
  )
}

describe("Header", () => {
  it("no reabre el drawer al navegar a otra ruta y volver", async () => {
    await act(async () => renderHeader())

    const hamburger = container.querySelector<HTMLButtonElement>("[data-header-hamburger]")
    if (!hamburger) throw new Error("No se encontró el botón del menú")
    expect(hamburger.getAttribute("aria-expanded")).toBe("false")

    await act(async () => {
      hamburger.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })
    expect(hamburger.getAttribute("aria-expanded")).toBe("true")

    navigation.pathname = "/artists"
    await act(async () => renderHeader())
    expect(hamburger.getAttribute("aria-expanded")).toBe("false")

    navigation.pathname = "/events"
    await act(async () => renderHeader())
    expect(hamburger.getAttribute("aria-expanded")).toBe("false")
  })
})
