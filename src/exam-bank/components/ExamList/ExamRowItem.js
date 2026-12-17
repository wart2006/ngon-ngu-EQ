/**
 * ExamRowItem — Pure presentation component for a single scannable exam row.
 */
(function (globalScope) {
  'use strict';

  function createIconSvg(kind) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    const isLarge = kind === 'doc-lg';
    svg.setAttribute('width', isLarge ? '26' : '14');
    svg.setAttribute('height', isLarge ? '26' : '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', isLarge ? '1.8' : '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (kind === 'clock') {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '12');
      c.setAttribute('r', '9');
      const p = document.createElementNS(svgNS, 'polyline');
      p.setAttribute('points', '12 7 12 12 15.5 14');
      svg.append(c, p);
    } else if (kind === 'doc-lg') {
      const r = document.createElementNS(svgNS, 'rect');
      r.setAttribute('x', '8');
      r.setAttribute('y', '4');
      r.setAttribute('width', '11');
      r.setAttribute('height', '14');
      r.setAttribute('rx', '2.5');
      r.setAttribute('transform', 'rotate(8 13.5 11)');
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', 'M7.5 7.5 6 7.8A2 2 0 0 0 4.5 10l1.4 8.2a2 2 0 0 0 2.3 1.6l6.8-1.2');
      const l1 = document.createElementNS(svgNS, 'line');
      l1.setAttribute('x1', '11');
      l1.setAttribute('y1', '9.5');
      l1.setAttribute('x2', '15.5');
      l1.setAttribute('y2', '10.2');
      const l2 = document.createElementNS(svgNS, 'line');
      l2.setAttribute('x1', '10.5');
      l2.setAttribute('y1', '12.8');
      l2.setAttribute('x2', '14.5');
      l2.setAttribute('y2', '13.4');
      svg.append(r, p, l1, l2);
    } else if (kind === 'download') {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4');
      const poly = document.createElementNS(svgNS, 'polyline');
      poly.setAttribute('points', '7 10 12 15 17 10');
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', '12');
      line.setAttribute('y1', '15');
      line.setAttribute('x2', '12');
      line.setAttribute('y2', '3');
      svg.append(p, poly, line);
    } else if (kind === 'arrow') {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', '5');
      line.setAttribute('y1', '12');
      line.setAttribute('x2', '19');
      line.setAttribute('y2', '12');
      const poly = document.createElementNS(svgNS, 'polyline');
      poly.setAttribute('points', '13 6 19 12 13 18');
      svg.append(line, poly);
    } else {
      const p1 = document.createElementNS(svgNS, 'path');
      p1.setAttribute('d', 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z');
      const p2 = document.createElementNS(svgNS, 'polyline');
      p2.setAttribute('points', '14 2 14 8 20 8');
      svg.append(p1, p2);
    }
    return svg;
  }

  /**
   * Render one exam document row element.
   * @param {Object} props
   * @param {Object} props.exam
   * @param {(exam: Object, triggerEl: HTMLElement) => void} props.onView
   * @param {(exam: Object) => void} props.onDownload
   */
  function renderExamRowItem(props) {
    const { exam, onView, onDownload } = props;
    const row = document.createElement('li');
    row.className = `ex-row-item theme-${exam.theme}`;

    const visual = document.createElement('div');
    visual.className = 'ex-row-visual';

    const iconBox = document.createElement('div');
    iconBox.className = 'ex-row-icon';
    iconBox.setAttribute('aria-hidden', 'true');
    iconBox.appendChild(createIconSvg('doc-lg'));

    const code = document.createElement('span');
    code.className = 'ex-row-code';
    code.textContent = exam.id;
    visual.append(iconBox, code);

    const info = document.createElement('div');
    info.className = 'ex-row-info';

    const metaRow = document.createElement('div');
    metaRow.className = 'ex-row-meta';

    const badge = document.createElement('span');
    badge.className = `ex-badge theme-${exam.theme}`;
    badge.textContent = `${exam.levelLabel} · ${exam.gradeTag}`;

    const catSpan = document.createElement('span');
    catSpan.className = 'ex-meta-piece';
    catSpan.textContent = exam.categoryLabel;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'ex-meta-piece';
    timeSpan.append(createIconSvg('clock'), exam.duration);

    const structSpan = document.createElement('span');
    structSpan.className = 'ex-meta-piece';
    structSpan.append(createIconSvg('doc'), exam.structure);

    metaRow.append(badge, catSpan, timeSpan, structSpan);

    const h2 = document.createElement('h2');
    h2.className = 'ex-row-title';
    h2.textContent = exam.title;

    const summary = document.createElement('p');
    summary.className = 'ex-row-summary';
    summary.textContent = exam.summary;

    info.append(metaRow, h2, summary);

    const actions = document.createElement('div');
    actions.className = 'ex-row-actions';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'ex-btn-view-row';
    viewBtn.append('Xem đề & Đáp án', createIconSvg('arrow'));
    viewBtn.addEventListener('click', () => onView && onView(exam, viewBtn));

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'ex-btn-dl-row';
    dlBtn.append(createIconSvg('download'), 'Tải đề (.txt)');
    dlBtn.setAttribute('aria-label', `Tải đề thi và đáp án ${exam.id}`);
    dlBtn.addEventListener('click', () => onDownload && onDownload(exam));

    actions.append(viewBtn, dlBtn);
    row.append(visual, info, actions);
    return row;
  }

  globalScope.ExamBank = globalScope.ExamBank || {};
  globalScope.ExamBank.renderExamRowItem = renderExamRowItem;
})(typeof window !== 'undefined' ? window : globalThis);

