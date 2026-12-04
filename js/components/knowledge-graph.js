import { inView, stagger } from 'motion';
import { animate, prefersReducedMotion } from '../motion.js';
import { el } from '../utils.js';

const NS = 'http://www.w3.org/2000/svg';
const WIDTH = 920;
const HEIGHT = 640;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;

function svgEl(tag, attrs, ...children) {
  const node = document.createElementNS(NS, tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null) continue;
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children.flat()) {
    if (child == null) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function shortLabel(text, max = 22) {
  const value = String(text || '');
  return value.length > max ? value.slice(0, max - 1).trimEnd() + '…' : value;
}

function layout(graph) {
  const subjects = graph.nodes.filter(node => node.type === 'subject');
  const topics = graph.nodes.filter(node => node.type === 'topic');
  const positions = new Map();
  positions.set('root', { x: CX, y: CY });
  const step = (Math.PI * 2) / Math.max(1, subjects.length);
  subjects.forEach((subject, index) => {
    const angle = -Math.PI / 2 + index * step;
    const x = CX + Math.cos(angle) * 172;
    const y = CY + Math.sin(angle) * 172;
    positions.set(subject.id, { x, y, angle });
    const own = topics.filter(topic => topic.subjectId === subject.subjectId);
    const spread = Math.min(step * 0.72, 0.8);
    own.forEach((topic, topicIndex) => {
      const topicAngle = angle + (topicIndex - (own.length - 1) / 2) * (spread / Math.max(1, own.length - 1 || 1));
      positions.set(topic.id, {
        x: CX + Math.cos(topicAngle) * 292,
        y: CY + Math.sin(topicAngle) * 292,
        angle: topicAngle
      });
    });
  });
  return positions;
}

export function knowledgeGraph(graph, onSelect) {
  const positions = layout(graph);
  const svg = svgEl('svg', {
    class: 'knowledge-graph',
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    role: 'img',
    'aria-label': 'Mapa de conocimiento con asignaturas y temas'
  });
  const edgeLayer = svgEl('g', { class: 'kg-edges' });
  const nodeLayer = svgEl('g', { class: 'kg-nodes' });
  svg.append(edgeLayer, nodeLayer);

  const edges = [];
  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const line = svgEl('line', {
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
      class: edge.from === 'root' ? 'kg-edge kg-edge-root' : 'kg-edge'
    });
    edgeLayer.append(line);
    edges.push(line);
  }

  const nodeGroups = [];
  for (const node of graph.nodes) {
    const position = positions.get(node.id);
    if (!position) continue;
    const group = svgEl('g', {
      class: `kg-node kg-${node.type} kg-status-${node.status || 'root'}`,
      tabindex: node.type === 'root' ? null : '0',
      role: node.type === 'root' ? null : 'button',
      'aria-label': node.type === 'topic'
        ? `${node.label}: ${node.accuracy == null ? 'sin datos' : node.accuracy + ' % de acierto'}. Abrir práctica.`
        : node.type === 'subject'
          ? `${node.label}. Abrir práctica de la asignatura.`
          : node.label
    });
    group.style.transformBox = 'fill-box';
    group.style.transformOrigin = 'center';

    if (node.type === 'root') {
      group.append(
        svgEl('circle', { cx: position.x, cy: position.y, r: 27, class: 'kg-root-circle' }),
        svgEl('text', {
          x: position.x, y: position.y + 5, class: 'kg-root-mark', 'text-anchor': 'middle'
        }, 'G'),
        svgEl('text', {
          x: position.x, y: position.y + 48, class: 'kg-root-label', 'text-anchor': 'middle'
        }, 'Tu curso')
      );
    } else if (node.type === 'subject') {
      group.append(
        svgEl('title', null, `${node.label}${node.accuracy == null ? '' : ` · ${node.accuracy} %`}`),
        svgEl('circle', { cx: position.x, cy: position.y, r: 19, class: 'kg-subject-circle' }),
        svgEl('text', {
          x: position.x, y: position.y + 4, class: 'kg-subject-mark', 'text-anchor': 'middle'
        }, node.mark || ''),
        svgEl('text', {
          x: position.x, y: position.y + 34, class: 'kg-subject-label', 'text-anchor': 'middle'
        }, shortLabel(node.label, 24))
      );
      group.addEventListener('click', () => onSelect({ type: 'subject', subjectId: node.subjectId }));
    } else {
      const anchor = position.x < CX ? 'end' : 'start';
      const dx = position.x < CX ? -11 : 11;
      group.append(
        svgEl('title', null, `${node.label} · ${node.accuracy == null ? 'sin datos' : node.accuracy + ' %'}`),
        svgEl('circle', { cx: position.x, cy: position.y, r: node.status === 'weak' ? 8 : 6.5, class: 'kg-topic-circle' }),
        svgEl('text', {
          x: position.x + dx, y: position.y + 3, class: 'kg-topic-label', 'text-anchor': anchor
        }, shortLabel(node.label, 19))
      );
      group.addEventListener('click', () => onSelect({
        type: 'topic', subjectId: node.subjectId, topic: node.topic
      }));
    }

    group.addEventListener('keydown', event => {
      if (node.type === 'root') return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      group.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    nodeLayer.append(group);
    nodeGroups.push(group);
  }

  if (!prefersReducedMotion() && !document.hidden) {
    for (const node of nodeGroups) node.style.opacity = '0';
    for (const line of edges) {
      const length = Math.hypot(
        Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
        Number(line.getAttribute('y2')) - Number(line.getAttribute('y1'))
      );
      line.style.strokeDasharray = String(length);
      line.style.strokeDashoffset = String(length);
    }
    inView(svg, () => {
      animate(edges, { strokeDashoffset: 0 }, { duration: 0.7, delay: stagger(0.008), easing: 'ease-out' });
      animate(nodeGroups, {
        opacity: [0, 1],
        transform: ['scale(0.82)', 'scale(1)']
      }, { duration: 0.38, delay: stagger(0.014), easing: [0.22, 1, 0.36, 1] });
    }, { amount: 0.18 });
  }

  return el('div', { class: 'kg-scroll' },
    svg,
    el('p', { class: 'kg-hint' }, 'Toca un tema para practicarlo. El tamaño y el color reflejan tu dominio real.')
  );
}
