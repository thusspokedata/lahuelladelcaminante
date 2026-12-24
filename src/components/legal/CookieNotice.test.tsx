import { act, type ComponentProps } from "react"
import { createRoot, type Root } from "react-dom/client"
import { NextIntlClientProvider } from "next-intl"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import CookieNotice from "./CookieNotice"

vi.mock("@/i18n/navigation", () => ({
  Link: (props: ComponentProps<"a">) => <a {...props} />,
}))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

describe("CookieNotice", () => {
  it("se cierra durante la sesión cuando localStorage tira error", async () => {
    const storageError = new DOMException("Storage unavailable", "SecurityError")
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw storageError
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw storageError
    })

    await act(async () => {
      root.render(
        <NextIntlClientProvider
          locale="es"
          messages={{
            cookieNotice: {
              ariaLabel: "Aviso de cookies",
              body: "Usamos cookies técnicas",
              dismiss: "Cerrar",
            },
          }}
        >
          <CookieNotice />
        </NextIntlClientProvider>
      )
    })

    expect(container.querySelector('[role="region"]')).not.toBeNull()

    const button = container.querySelector("button")
    if (!button) throw new Error("No se encontró el botón para cerrar el aviso")
    await act(async () => {
      button.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })

    expect(container.querySelector('[role="region"]')).toBeNull()
  })
})
