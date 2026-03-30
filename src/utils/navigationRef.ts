import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from '../types/navigation';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const pendingActions: Array<() => void> = [];

function runOrQueue(action: () => void) {
  if (navigationRef.isReady()) {
    action();
    return;
  }
  pendingActions.push(action);
}

export function onNavigationReady() {
  while (pendingActions.length > 0) {
    const action = pendingActions.shift();
    action?.();
  }
}

type NavigateArgs<T extends keyof RootStackParamList> =
  undefined extends RootStackParamList[T]
    ? [name: T, params?: RootStackParamList[T]]
    : [name: T, params: RootStackParamList[T]];

export function navigate<T extends keyof RootStackParamList>(
  ...args: NavigateArgs<T>
) {
  runOrQueue(() => {
    (navigationRef.navigate as (...innerArgs: NavigateArgs<T>) => void)(...args);
  });
}

export function replace<T extends keyof RootStackParamList>(
  ...args: NavigateArgs<T>
) {
  runOrQueue(() => {
    const [name, params] = args;
    navigationRef.resetRoot({
      index: 0,
      routes: [{ name, params }],
    });
  });
}
