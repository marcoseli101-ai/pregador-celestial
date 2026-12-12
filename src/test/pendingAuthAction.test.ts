import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  clearPendingAuthAction,
  getResumableActionHandler,
  PENDING_AUTH_STORAGE_KEY,
  PENDING_AUTH_TTL_MS,
  readPendingAuthAction,
  registerResumableAction,
  savePendingAuthAction,
  subscribeResumableActions,
} from "@/lib/pendingAuthAction";

describe("pendingAuthAction", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("salva, lê e limpa ação serializável no sessionStorage", () => {
    const ok = savePendingAuthAction({
      id: "gerar-sermao",
      rota: "/gerador-pregacoes",
      params: { tema: "Graça", textoBase: "Efésios 2:8" },
    });

    expect(ok).toBe(true);

    const read = readPendingAuthAction();
    expect(read).not.toBeNull();
    expect(read?.id).toBe("gerar-sermao");
    expect(read?.rota).toBe("/gerador-pregacoes");
    expect(read?.params).toEqual({ tema: "Graça", textoBase: "Efésios 2:8" });
    expect(typeof read?.createdAt).toBe("number");

    clearPendingAuthAction();
    expect(readPendingAuthAction()).toBeNull();
  });

  it("expira e remove ação após 10 minutos", () => {
    const baseTime = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockReturnValue(baseTime);

    savePendingAuthAction({
      id: "abrir-assistente",
      rota: "/",
    });

    // Dentro do limite de 10 minutos: ainda válida
    expect(readPendingAuthAction(baseTime + PENDING_AUTH_TTL_MS - 1000)?.id).toBe(
      "abrir-assistente"
    );

    // Após 10 minutos: expirada e removida
    expect(readPendingAuthAction(baseTime + PENDING_AUTH_TTL_MS + 1)).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY)).toBeNull();

    vi.restoreAllMocks();
  });

  it("trata sessionStorage bloqueado sem lançar exceção", () => {
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("SecurityError: blocked");
      });
    const getItemSpy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("SecurityError: blocked");
      });
    const removeItemSpy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(() => {
        throw new Error("SecurityError: blocked");
      });

    expect(() =>
      savePendingAuthAction({ id: "criar-imagem-versiculo", rota: "/" })
    ).not.toThrow();
    expect(savePendingAuthAction({ id: "criar-imagem-versiculo", rota: "/" })).toBe(
      false
    );
    expect(() => readPendingAuthAction()).not.toThrow();
    expect(readPendingAuthAction()).toBeNull();
    expect(() => clearPendingAuthAction()).not.toThrow();

    setItemSpy.mockRestore();
    getItemSpy.mockRestore();
    removeItemSpy.mockRestore();
  });

  it("registra, notifica e remove handlers no registro de ações", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeResumableActions(listener);

    const handler = vi.fn();
    const unregister = registerResumableAction("abrir-assistente", handler);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(getResumableActionHandler("abrir-assistente")).toBe(handler);

    unregister();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(getResumableActionHandler("abrir-assistente")).toBeUndefined();

    unsubscribe();
  });
});
