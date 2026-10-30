import { Children, cloneElement, createElement, isValidElement, type HTMLAttributes, type ReactNode } from 'react';
import type { DeviceSelection } from '../../api/preferencesApi';
export interface SettingsBindings {
  draft: DeviceSelection; devices: MediaDeviceInfo[]; busy: boolean; outputSupported: boolean;
  close: () => void; tab: (tab: 'devices' | 'notifications') => void; select: (field: keyof DeviceSelection, value: string | null) => void;
  microphoneLevel: number;
}
interface NodeProps extends HTMLAttributes<HTMLElement> { 'data-name'?: string; 'data-node-id'?: string }
function text(node: ReactNode): string { return typeof node === 'string' ? node : isValidElement<NodeProps>(node) ? Children.toArray(node.props.children).map(text).join('').trim() : ''; }
/** Native captured hierarchy is unchanged for reference renders; functional mode binds the modal only. */
export function bindSettingsTree(tree: ReactNode, bindings?: SettingsBindings): ReactNode {
  if (!bindings) return tree;
  const b = bindings;
  function visit(node: ReactNode, field?: keyof DeviceSelection, input = false): ReactNode {
    if (!isValidElement<NodeProps>(node)) return node;
    const p = node.props, name = p['data-name']; const value = text(node);
    if (name === 'Input Field') field = value.startsWith('Video') ? 'cameraDeviceId' : value.startsWith('Microphone') ? 'microphoneDeviceId' : value.startsWith('Speakers') ? 'speakerDeviceId' : undefined;
    const inside = input || name === 'Input Box';
    const children = Children.map(p.children, child => visit(child, field, inside));
    if (name === 'Text' && inside && field) {
      const key = field; const kind = key === 'cameraDeviceId' ? 'videoinput' : key === 'microphoneDeviceId' ? 'audioinput' : 'audiooutput';
      const label = key === 'cameraDeviceId' ? 'Camera' : key === 'microphoneDeviceId' ? 'Microphone' : 'Speakers';
      const devices = b.devices.filter(device => device.kind === kind && device.deviceId);
      return createElement('select', { key: node.key, className: 'device-select', 'aria-label': label, value: b.draft[key] ?? '', disabled: b.busy || key === 'speakerDeviceId' && !b.outputSupported,
        onChange: (event: React.ChangeEvent<HTMLSelectElement>) => b.select(key, event.target.value || null),
        'data-node-id': p['data-node-id'] },
      <option value="">Browser default</option>, devices.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `${label} ${index + 1}`}</option>));
    }
    if (name === 'Navigation Item' || name === 'Outline/Cross') {
      const close = name === 'Outline/Cross'; const label = close ? 'Close settings without applying' : value;
      return createElement('button', { ...p, key: node.key, type: 'button', disabled: b.busy, 'aria-label': label, onClick: close ? b.close : () => b.tab(value === 'Notifications' ? 'notifications' : 'devices') }, children);
    }
    if (name === 'Button' && value === 'Test') return createElement('button', { ...p, key: node.key, type: 'button', disabled: true, 'aria-label': 'Speaker test unavailable' }, children);
    if (name === 'Progress') return cloneElement(node, { style: { ...p.style, width: `${Math.round(b.microphoneLevel * 100)}%` }, children });
    return cloneElement(node, { children });
  }
  function find(node: ReactNode): ReactNode {
    if (!isValidElement<NodeProps>(node)) return null;
    if (node.props['data-name'] === 'Settings Modal/Desktop') return visit(cloneElement(node, { className: `${node.props.className ?? ''} device-modal-capture` }));
    for (const child of Children.toArray(node.props.children)) { const found = find(child); if (found) return found; }
    return null;
  }
  return find(tree);
}
