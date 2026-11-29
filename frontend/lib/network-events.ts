// lib/network-events.ts
type Listener = (isOffline: boolean) => void;

const listeners: Listener[] = [];

export const networkEmitter = {
  subscribe: (l: Listener) => { listeners.push(l); },
  trigger: (isOffline: boolean) => {
    listeners.forEach((l) => l(isOffline));
  }
};