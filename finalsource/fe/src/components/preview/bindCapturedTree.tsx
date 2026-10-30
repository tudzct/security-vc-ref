import { Children, cloneElement, createElement, isValidElement, type ChangeEvent, type HTMLAttributes, type ReactNode } from 'react';
import type { MediaKind, PreviewState } from '../../services/previewService';
import { MediaPreview } from './MediaPreview';

export interface FrameBindings {
  join?: () => void;
  joinPending?: boolean;
  draftLocked?: boolean;
  state: PreviewState;
  displayName: string;
  pending: boolean;
  denied: boolean;
  viewer: boolean;
  videoStream?: MediaStream;
  setDisplayName: (name: string) => void;
  toggle: (kind: MediaKind) => void;
  grant: () => void;
  dismiss: () => void;
  showMenu: () => void;
  showSettings?: () => void;
  showBackground?: () => void;
}

interface CapturedProps extends HTMLAttributes<HTMLElement> {
  'data-name'?: string;
  'data-node-id'?: string;
  src?: string;
}

function nodeText(node: ReactNode): string {
  if (typeof node === 'string') return node;
  if (!isValidElement<CapturedProps>(node)) return '';
  return Children.toArray(node.props.children).map(nodeText).join('').trim();
}

/** Bind behavior to captured nodes without rewriting their visual hierarchy. */
export function bindCapturedTree(tree: ReactNode, bindings?: FrameBindings): ReactNode {
  if (!bindings) return tree;
  const b = bindings;
  let controlIndex = 0;
  function visit(node: ReactNode, ancestors: readonly string[] = [], mediaKind?: MediaKind): ReactNode {
    if (!isValidElement<CapturedProps>(node)) return node;
    const props = node.props;
    const name = props['data-name'] ?? '';
    const path = [...ancestors, name];
    const text = nodeText(node);
    const isControl = name === 'Action Button/Desktop' || name === 'Action Button/Mobile';
    const currentControl = isControl ? controlIndex++ : -1;
    const childMediaKind = isControl ? currentControl === 0 ? 'microphone' : currentControl === 1 ? 'camera' : undefined : mediaKind;
    const children = Children.map(props.children, (child) => visit(child, path, childMediaKind));

    if (node.type === 'p' && ancestors.includes('Input Field')) {
      return createElement('input', {
        key: node.key,
        'data-node-id': props['data-node-id'],
        'data-name': 'Display Name',
        className: `${props.className ?? ''} preview-name-input`,
        style: { color: b.displayName ? '#eff0fa' : undefined },
        'aria-label': 'Display name',
        'aria-invalid': b.displayName.length > 0 && !b.state.isReadyToJoin,
        placeholder: text.startsWith('Enter') ? text : 'Enter name',
        value: b.displayName,
        autoComplete: 'off',
        onChange: (event: ChangeEvent<HTMLInputElement>) => b.setDisplayName(event.target.value),
        disabled: b.denied || b.joinPending || b.draftLocked,
      });
    }

    if (isControl) {
      if (currentControl === 2 && b.showBackground && name === 'Action Button/Desktop') return createElement('button', { ...props, key: node.key, type: 'button', 'aria-label': 'Virtual backgrounds', disabled: b.pending || b.denied || b.joinPending || b.draftLocked, onClick: b.showBackground }, children);
      const settings = currentControl === 3 || name === 'Action Button/Mobile' && currentControl === 2;
      if (settings && b.showSettings) return createElement('button', { ...props, key: node.key, type: 'button', 'aria-label': 'Device settings', disabled: b.pending || b.denied || b.joinPending || b.draftLocked, onClick: b.showSettings }, children);
      const kind: MediaKind = currentControl === 0 ? 'microphone' : 'camera';
      const interactive = currentControl < 2;
      return cloneElement(node, {
        role: interactive ? 'button' : undefined,
        tabIndex: interactive && !b.denied ? 0 : -1,
        'aria-label': interactive ? `${kind === 'camera' ? 'Camera' : 'Microphone'} ${b.state[`${kind}Enabled`] ? 'on' : 'off'}` : 'Preview setting unavailable',
        'aria-pressed': interactive ? b.state[`${kind}Enabled`] : undefined,
        'aria-disabled': b.pending || b.denied || b.viewer || !interactive,
        onClick: interactive ? () => { if (!b.denied && !b.pending && !b.joinPending && !b.draftLocked && !b.viewer) b.toggle(kind); } : undefined,
        onKeyDown: interactive ? (event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!b.denied && !b.pending && !b.joinPending && !b.draftLocked && !b.viewer) b.toggle(kind); }
        } : undefined,
        children,
      });
    }

    if (name === 'Icon Button' && mediaKind) {
      return cloneElement(node, { style: { ...props.style, background: b.state[`${mediaKind}Enabled`] ? 'transparent' : '#2e3038', borderColor: b.state[`${mediaKind}Enabled`] ? '#272a31' : '#2e3038' }, children });
    }

    if (node.type === 'img' && ancestors.at(-1) === 'Icon' && mediaKind) {
      const mobile = ancestors.includes('Action Button/Mobile');
      const icons = mobile ? {
        microphone: { on: 'e38e25d2e3037bdabc7d0a1faef721dc70f42e7a9be9108d8a408981d13efdcb.svg', off: 'b281e19a825d43948f2b5b5f95b9ea83a0f3675f48aa57481792a51c0700596a.svg' },
        camera: { on: 'dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg', off: '4e213fc3d3eb55c750fd0522dc0fc4ff95c2b4d95f92ca831478466a5f9a3eb6.svg' },
      } : {
        microphone: { on: '1224033d86387f2f5deea486ce63c478a083c8ec60948ebf51ad0bae71e2fb33.svg', off: 'd40020579518d3772026e28f4927a7aec5c7ecb55c5a4cea3f1e4dae5c03a755.svg' },
        camera: { on: '93ff6b0765ae553b1a4148f8ff6d89e26221330f7827271cee1cd654153e3729.svg', off: '0ff4df0d2a397efa32e59c32d11e169c24925d8d7370a162bf0d880649726905.svg' },
      };
      return cloneElement(node, { src: `/preview-assets/${icons[mediaKind][b.state[`${mediaKind}Enabled`] ? 'on' : 'off']}` });
    }

    if (name === 'Outline/Overflow, More, Dots - Vertical') {
      return cloneElement(node, {
        role: 'button', tabIndex: b.denied ? -1 : 0, 'aria-label': 'Show device menu',
        onClick: (event) => { event.stopPropagation(); if (!b.denied) b.showMenu(); },
        onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); if (!b.denied) b.showMenu(); } },
        children,
      });
    }

    if (name === 'Button') {
      const joins = /^Join (Now|Room)$/.test(text);
      if (joins && b.join) return createElement('button', {
        ...props, key: node.key, type: 'button', onClick: b.join,
        disabled: b.pending || b.denied || b.joinPending || !b.state.isReadyToJoin,
        'aria-label': text, 'aria-busy': b.joinPending,
      }, children);
      const action = text === 'Retry' || text === 'Grant Permissions' ? b.grant : text === 'Dismiss' ? b.dismiss : undefined;
      if (action) return createElement('button', {
        ...props, key: node.key, type: 'button', onClick: action,
        disabled: b.pending,
        'aria-label': text,
      }, children);
      return cloneElement(node, { 'aria-disabled': true, tabIndex: -1, children });
    }

    if (name === '_Change Dialog') {
      return cloneElement(node, { role: 'dialog', 'aria-modal': true, 'aria-label': 'Camera and microphone permission denied', tabIndex: -1, children });
    }

    if (name === 'Image' && ancestors.includes('Video Tile')) {
      return cloneElement(node, { 'aria-hidden': true, style: { ...props.style, visibility: 'hidden' }, children });
    }

    if (node.type === 'p' && (ancestors.includes('Avatar') || ancestors.includes('Name Tag'))) {
      const value = ancestors.includes('Avatar') ? b.displayName.trim().split(/\s+/).map((part) => part[0] ?? '').join('').slice(0, 2).toUpperCase() : b.displayName;
      return cloneElement(node, { children: value });
    }

    if (name === 'Video Tile' && !props.className?.includes('opacity-0')) {
      const media = b.videoStream && b.state.cameraEnabled ? <MediaPreview key="live-camera" stream={b.videoStream} /> : null;
      const permission = b.state.cameraPermission === 'UNKNOWN' && b.state.microphonePermission === 'UNKNOWN' && !b.viewer && !b.denied
        ? <button key="grant" type="button" className="preview-permission-action" onClick={b.grant} disabled={b.pending}>{b.pending ? 'Requesting access…' : 'Grant Permissions'}</button> : null;
      return cloneElement(node, { children: <>{children}{media}{permission}</> });
    }

    if (node.type === 'button') return cloneElement(node, { 'aria-disabled': true, tabIndex: -1, children });
    return cloneElement(node, { children });
  }
  return visit(tree);
}
