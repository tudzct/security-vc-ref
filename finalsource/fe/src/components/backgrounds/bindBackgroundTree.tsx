import { Children, cloneElement, createElement, isValidElement, type HTMLAttributes, type ReactNode } from 'react';
import { bindCapturedTree, type FrameBindings } from '../preview/bindCapturedTree';
import { MediaPreview } from '../preview/MediaPreview';
import type { Background } from '../../api/backgroundApi';
import { backgroundAsset } from '../../api/backgroundApi';
import assets from './catalog-assets.json';
export interface BackgroundBindings {
  items: Background[]; selectedId: string | null; stream?: MediaStream; pending: boolean; loading: boolean;
  close: () => void; select: (id: string | null) => void;
}
export interface BackgroundFrameBindings { frame?: FrameBindings; background?: BackgroundBindings; panelOnly?: boolean }
interface Props extends HTMLAttributes<HTMLElement> { 'data-node-id'?: string; 'data-name'?: string; src?: string }
export function bindBackgroundTree(tree: ReactNode, bindings?: BackgroundFrameBindings): ReactNode {
  if (!bindings) return tree;
  const bound = bindCapturedTree(tree, bindings.frame); const b = bindings.background;
  function visit(node: ReactNode): ReactNode {
    if (!isValidElement<Props>(node)) return node;
    const p = node.props, id = p['data-node-id'], name = p['data-name'];
    const children = Children.map(p.children, visit);
    if (!b) return cloneElement(node, { children });
    if (name === 'Poll Panel/Desktop') return cloneElement(node, { role: 'dialog', 'aria-modal': false, 'aria-label': 'Virtual Background', 'aria-busy': b.pending || b.loading, className: (p.className ?? '') + ' virtual-background-panel', children });
    if (id === '6062:2745') return createElement('button', { ...p, key: node.key, type: 'button', 'aria-label': 'Close virtual backgrounds', onClick: b.close }, children);
    if (id === '6062:2747') return cloneElement(node, { style: { ...p.style, position: 'relative', overflow: 'hidden' }, children: <>{children}{b.stream && <MediaPreview stream={b.stream} />}</> });
    if (name === 'Effect') {
      const slot = assets.find(item => item.nodeId === id);
      const item = slot && b.items.find(item => item.assetReference === slot.assetReference);
      const clear = id === '6062:2752'; const visualOnly = !clear && !slot;
      const chosen = clear ? b.selectedId === null : !!item && b.selectedId === item.backgroundId;
      return createElement('button', { ...p, key: node.key, type: 'button', 'aria-label': clear ? 'No effect' : item?.name ?? (id === '6062:2756' ? 'Blur unavailable' : id === '6062:2760' ? 'Touch-up unavailable' : 'Background unavailable'), disabled: visualOnly || !!slot && !item || b.pending || b.loading,
        'aria-pressed': visualOnly ? undefined : chosen, onClick: clear ? () => b.select(null) : item ? () => b.select(item.backgroundId) : undefined,
        style: { ...p.style, border: chosen ? '2px solid #2572ed' : '0', cursor: visualOnly ? 'default' : 'pointer' } }, children);
    }
    if (name === 'Slider') return cloneElement(node, { role: 'slider', 'aria-label': 'Blur intensity unavailable', 'aria-disabled': true, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 17, children });
    if (node.type === 'img') {
      const slot = assets.find(item => item.url === p.src); const item = slot && b.items.find(item => item.assetReference === slot.assetReference);
      if (slot && !item) return cloneElement(node, { style: { ...p.style, visibility: 'hidden' } });
      if (item) return cloneElement(node, { src: backgroundAsset(item.assetReference) });
    }
    return cloneElement(node, { children });
  }
  if (bindings.panelOnly) {
    function find(node: ReactNode): ReactNode {
      if (!isValidElement<Props>(node)) return null;
      if (node.props['data-name'] === 'Poll Panel/Desktop') return visit(node);
      for (const child of Children.toArray(node.props.children)) { const found = find(child); if (found) return found; }
      return null;
    }
    return find(bound);
  }
  return visit(bound);
}
