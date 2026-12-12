export type ResumableActionId =
  | "abrir-assistente"
  | "compartilhar-versiculo"
  | "criar-imagem-versiculo"
  | "gerar-sermao"
  | "aviso-continuar";

export interface PendingActionDescriptor {
  id: ResumableActionId | string;
  rota?: string;
  params?: Record<string, unknown>;
}

export interface PendingActionPayload {
  id: string;
  rota: string;
  params?: Record<string, unknown>;
  createdAt: number;
}

export type ActionResumeHandler = (
  params?: Record<string, unknown>
) => void | Promise<void>;

export const PENDING_AUTH_STORAGE_KEY = "pregador:pending_auth_action_v1";
export const PENDING_AUTH_TTL_MS = 10 * 60 * 1000; // 10 minutos

const registry = new Map<string, ActionResumeHandler>();
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      // ignora erro de listener isolado
    }
  }
}

function getCurrentRoute(): string {
  try {
    return `${window.location.pathname}${window.location.search}`;
  } catch {
    return "/";
  }
}

export function clearPendingAuthAction(): void {
  try {
    window.sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
  } catch {
    // sessionStorage pode estar bloqueado pelo navegador
  }
}

export function savePendingAuthAction(descriptor: PendingActionDescriptor): boolean {
  if (!descriptor || typeof descriptor.id !== "string" || !descriptor.id.trim()) {
    return false;
  }

  const payload: PendingActionPayload = {
    id: descriptor.id.trim(),
    rota:
      typeof descriptor.rota === "string" && descriptor.rota.trim()
        ? descriptor.rota
        : getCurrentRoute(),
    ...(descriptor.params !== undefined ? { params: descriptor.params } : {}),
    createdAt: Date.now(),
  };

  try {
    window.sessionStorage.setItem(
      PENDING_AUTH_STORAGE_KEY,
      JSON.stringify(payload)
    );
    return true;
  } catch {
    // sessionStorage bloqueado ou indisponível
    return false;
  }
}

export function readPendingAuthAction(
  now: number = Date.now()
): PendingActionPayload | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PendingActionPayload> | null;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.id !== "string" ||
      !parsed.id.trim() ||
      typeof parsed.rota !== "string" ||
      typeof parsed.createdAt !== "number" ||
      !Number.isFinite(parsed.createdAt)
    ) {
      clearPendingAuthAction();
      return null;
    }

    if (now - parsed.createdAt > PENDING_AUTH_TTL_MS || parsed.createdAt > now + 60_000) {
      clearPendingAuthAction();
      return null;
    }

    const params =
      parsed.params &&
      typeof parsed.params === "object" &&
      !Array.isArray(parsed.params)
        ? (parsed.params as Record<string, unknown>)
        : undefined;

    return {
      id: parsed.id.trim(),
      rota: parsed.rota,
      ...(params !== undefined ? { params } : {}),
      createdAt: parsed.createdAt,
    };
  } catch {
    clearPendingAuthAction();
    return null;
  }
}

export function registerResumableAction(
  id: string,
  handler: ActionResumeHandler
): () => void {
  registry.set(id, handler);
  notifyListeners();

  return () => {
    if (registry.get(id) === handler) {
      registry.delete(id);
      notifyListeners();
    }
  };
}

export function getResumableActionHandler(
  id: string
): ActionResumeHandler | undefined {
  return registry.get(id);
}

export function subscribeResumableActions(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
