'use strict';

function layoutCompetencies(skills, vertical) {
  const ranks = new Map();
  const depth = levels(skills);
  const children = new Map(skills.map(skill => [skill.id, []]));
  for (const skill of skills) {
    const rank = depth.get(skill.id);
    if (!ranks.has(rank)) ranks.set(rank, []);
    ranks.get(rank).push(skill);
    for (const parent of skill.prerequisites) children.get(parent).push(skill.id);
  }

  const layers = [...ranks.keys()].sort((a,b) => a-b).map(rank => ranks.get(rank));
  const order = new Map(layers.flatMap(layer => layer.map((skill,index) => [skill.id,(index + .5) / layer.length])));
  function reorder(layer, adjacent) {
    function average(skill) {
      const links = adjacent(skill);
      return links.length ? links.reduce((sum,id) => sum + order.get(id), 0) / links.length : order.get(skill.id);
    }
    const weights = new Map(layer.map(skill => [skill.id, average(skill)]));
    layer.sort((a,b) => weights.get(a.id) - weights.get(b.id));
    layer.forEach((skill,index) => order.set(skill.id, (index + .5) / layer.length));
  }
  for (const layer of layers.slice(1)) reorder(layer, skill => skill.prerequisites);
  for (const layer of layers.slice(0,-1).reverse()) reorder(layer, skill => children.get(skill.id));

  const width = vertical ? 166 : 208;
  const height = vertical ? 108 : 98;
  const mainSize = vertical ? height : width;
  const crossSize = vertical ? width : height;
  const mainGap = vertical ? 60 : 90;
  const crossGap = vertical ? 22 : 32;
  const padding = vertical ? 18 : 32;
  const span = (count, size, gap) => Math.max(0, count - 1) * (size + gap) + size;
  const mainExtent = 2 * padding + span(layers.length, mainSize, mainGap);
  const crossExtent = 2 * padding + span(Math.max(1, ...layers.map(layer => layer.length)), crossSize, crossGap);
  const nodes = new Map();
  for (const [rank, layer] of layers.entries()) {
    const crossStart = (crossExtent - span(layer.length, crossSize, crossGap)) / 2;
    for (const [index, skill] of layer.entries()) {
      const main = padding + rank * (mainSize + mainGap);
      const cross = crossStart + index * (crossSize + crossGap);
      nodes.set(skill.id, {skill, x:vertical ? cross : main, y:vertical ? main : cross, width, height});
    }
  }

  return {nodes, width:vertical ? crossExtent : mainExtent, height:vertical ? mainExtent : crossExtent, vertical};
}

function createCompetencyMap(root, {openSkill, getStatus, statusLabels}) {
  const viewport = root.querySelector('.carte-defilement');
  const spacer = root.querySelector('.carte-emprise');
  const stage = root.querySelector('.carte-noeuds');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const palette = getComputedStyle(root);
  const edge = palette.getPropertyValue('--edge').trim() || '#6d588d';
  const edgeActive = palette.getPropertyValue('--edge-active').trim() || '#5a308c';
  const edgeMuted = palette.getPropertyValue('--edge-muted').trim() || '#a291b7';
  const indicator = root.querySelector('output');
  const zoomIn = root.querySelector('[data-zoom="in"]');
  const zoomOut = root.querySelector('[data-zoom="out"]');
  const fit = root.querySelector('[data-zoom="fit"]');
  const reducedWidth = window.matchMedia('(max-width: 760px)');
  const minZoom = .12;
  const maxZoom = 2;
  const positions = new Map();
  let selectedCourse = null;
  let graph = null;
  let signature = null;
  let zoom = 1;
  let offsetX = 0;
  let offsetY = 0;
  let frame = null;
  let resizeFrame = null;
  let highlight = null;
  let hovered = null;
  let dragging = null;
  let pinch = null;
  const controls = new Map();

  function layoutSurface() {
    const mapWidth = graph.width * zoom;
    const mapHeight = graph.height * zoom;
    offsetX = Math.max(0, (viewport.clientWidth - mapWidth) / 2);
    offsetY = graph.vertical ? 0 : Math.min(42, Math.max(0, (viewport.clientHeight - mapHeight) / 2));
    spacer.style.width = Math.ceil(mapWidth + 2 * offsetX) + 'px';
    spacer.style.height = Math.ceil(mapHeight + 2 * offsetY) + 'px';
    stage.style.left = offsetX + 'px';
    stage.style.top = offsetY + 'px';
    stage.style.transform = 'scale(' + zoom + ')';
    const value = Math.round(100 * zoom) + ' %';
    if (indicator.value !== value) indicator.value = value;
    zoomIn.disabled = zoom >= maxZoom;
    zoomOut.disabled = zoom <= minZoom;
    requestDraw();
  }

  function anchorAt(x, y) {
    return {x:(viewport.scrollLeft + x - offsetX) / zoom, y:(viewport.scrollTop + y - offsetY) / zoom};
  }

  function changeZoom(next, x, y, anchor = anchorAt(x,y)) {
    if (!graph) return;
    zoom = Math.min(maxZoom, Math.max(minZoom, next));
    layoutSurface();
    viewport.scrollLeft = anchor.x * zoom + offsetX - x;
    viewport.scrollTop = anchor.y * zoom + offsetY - y;
    requestDraw();
  }

  function zoomAtCenter(factor) {
    changeZoom(zoom * factor, viewport.clientWidth / 2, viewport.clientHeight / 2);
  }

  function fitGraph() {
    if (!graph) return;
    const fitScale = Math.min(1, viewport.clientWidth / graph.width, viewport.clientHeight / graph.height);
    zoom = Math.max(minZoom, fitScale);
    layoutSurface();
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
  }

  function endpoint(from, to) {
    if (graph.vertical) return [from.x + from.width / 2, from.y + from.height, to.x + to.width / 2, to.y];
    return [from.x + from.width, from.y + from.height / 2, to.x, to.y + to.height / 2];
  }

  function draw() {
    frame = null;
    if (!ctx || !graph || !viewport.clientWidth || !viewport.clientHeight) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(density,0,0,density,0,0);
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    ctx.translate(offsetX - viewport.scrollLeft, offsetY - viewport.scrollTop);
    ctx.scale(zoom, zoom);
    const focus = hovered ?? highlight;
    const edges = [];
    for (const to of graph.nodes.values()) {
      for (const source of to.skill.prerequisites) {
        const [x1,y1,x2,y2] = endpoint(graph.nodes.get(source), to);
        const isRelated = focus === source || focus === to.skill.id;
        edges.push({x1,y1,x2,y2,isRelated});
      }
    }
    edges.sort((a,b) => Number(a.isRelated) - Number(b.isRelated));
    for (const {x1,y1,x2,y2,isRelated} of edges) {
      const xMid = (x1 + x2) / 2;
      const yMid = (y1 + y2) / 2;
      const stroke = isRelated ? edgeActive : (focus ? edgeMuted : edge);
      ctx.strokeStyle = ctx.fillStyle = stroke;
      ctx.lineWidth = (isRelated ? 2.8 : 1.5) / zoom;
      ctx.beginPath();
      ctx.moveTo(x1,y1);
      if (graph.vertical) ctx.bezierCurveTo(x1,yMid,x2,yMid,x2,y2);
      else ctx.bezierCurveTo(xMid,y1,xMid,y2,x2,y2);
      ctx.stroke();
      const arrow = 7 / Math.sqrt(zoom);
      ctx.beginPath();
      ctx.moveTo(x2,y2);
      if (graph.vertical) {
        ctx.lineTo(x2-arrow/2,y2-arrow);
        ctx.lineTo(x2+arrow/2,y2-arrow);
      } else {
        ctx.lineTo(x2-arrow,y2-arrow/2);
        ctx.lineTo(x2-arrow,y2+arrow/2);
      }
      ctx.fill();
    }
  }

  function requestDraw() {
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function positionKey() {
    return selectedCourse + (graph.vertical ? '/vertical' : '/horizontal');
  }

  function rememberPosition() {
    if (graph) positions.set(positionKey(), {zoom,left:viewport.scrollLeft,top:viewport.scrollTop});
  }

  function setCourse(course) {
    const vertical = reducedWidth.matches;
    const sameOrientation = graph?.vertical === vertical;
    const sameCourse = course.id === selectedCourse;
    const nextSignature = JSON.stringify(course.skills.map(skill => [skill.id,skill.title,skill.prerequisites]));
    if (!sameCourse || !sameOrientation || nextSignature !== signature) {
      if (graph) rememberPosition();
      selectedCourse = course.id;
      signature = nextSignature;
      highlight = null;
      hovered = null;
      graph = layoutCompetencies(course.skills, vertical);
      controls.clear();
      stage.replaceChildren();
      for (const {skill,x,y,width,height} of graph.nodes.values()) {
        const node = document.createElement('button');
        const title = document.createElement('span');
        const status = document.createElement('span');
        node.type = 'button';
        node.className = 'noeud-competence';
        node.id = 'noeud-' + skill.id;
        node.setAttribute('aria-haspopup','dialog');
        title.className = 'noeud-titre';
        title.textContent = skill.title;
        status.className = 'noeud-statut';
        node.style.left = x + 'px';
        node.style.top = y + 'px';
        node.style.width = width + 'px';
        node.style.height = height + 'px';
        node.append(title,status);
        node.addEventListener('click', () => openSkill(skill.id));
        node.addEventListener('focus', () => { highlight = skill.id; requestDraw(); });
        node.addEventListener('blur', () => { highlight = null; requestDraw(); });
        node.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse') { hovered = skill.id; requestDraw(); }
        });
        node.addEventListener('pointerleave', () => { hovered = null; requestDraw(); });
        controls.set(skill.id, {node,status});
        stage.append(node);
      }
      const saved = positions.get(positionKey());
      if (saved) {
        zoom = saved.zoom;
        layoutSurface();
        viewport.scrollLeft = saved.left;
        viewport.scrollTop = saved.top;
      } else {
        zoom = 1;
        layoutSurface();
        viewport.scrollLeft = vertical ? Math.max(0,(graph.width - viewport.clientWidth) / 2) : 0;
        viewport.scrollTop = vertical ? 0 : Math.max(0,(graph.height - viewport.clientHeight) / 2);
      }
    } else {
      layoutSurface();
    }
    for (const [id,{node,status}] of controls) {
      const value = getStatus(id);
      node.dataset.avancement = value;
      status.textContent = statusLabels[value];
    }
  }

  function adjustViewport() {
    if (resizeFrame !== null) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = null;
      if (!graph || !viewport.clientWidth) return;
      if (graph.vertical !== reducedWidth.matches) redraw();
      else layoutSurface();
    });
  }

  function redraw() {
    if (currentCourse) setCourse(currentCourse);
  }

  viewport.addEventListener('scroll', requestDraw, {passive:true});
  if (typeof ResizeObserver === 'function') new ResizeObserver(adjustViewport).observe(viewport);
  else window.addEventListener('resize', adjustViewport);
  zoomIn.onclick = () => zoomAtCenter(1.25);
  zoomOut.onclick = () => zoomAtCenter(.8);
  fit.onclick = fitGraph;
  viewport.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const box = viewport.getBoundingClientRect();
    changeZoom(zoom * Math.exp(-event.deltaY * .006), event.clientX - box.left, event.clientY - box.top);
  }, {passive:false});
  viewport.addEventListener('keydown', event => {
    if (!['+','=', '-', '0'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === '0') fitGraph();
    else zoomAtCenter(event.key === '-' ? .8 : 1.25);
  });
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return;
    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('carte-en-deplacement');
    dragging = {id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
  });
  viewport.addEventListener('pointermove', event => {
    if (dragging?.id !== event.pointerId) return;
    viewport.scrollLeft = dragging.left + dragging.x - event.clientX;
    viewport.scrollTop = dragging.top + dragging.y - event.clientY;
  });
  viewport.addEventListener('lostpointercapture', () => {
    dragging = null;
    viewport.classList.remove('carte-en-deplacement');
  });

  function touchCenter(event) {
    const [first,second] = event.touches;
    const box = viewport.getBoundingClientRect();
    return {x:(first.clientX+second.clientX)/2-box.left,y:(first.clientY+second.clientY)/2-box.top,
      distance:Math.hypot(first.clientX-second.clientX, first.clientY-second.clientY)};
  }
  viewport.addEventListener('touchstart', event => {
    if (event.touches.length !== 2) return;
    event.preventDefault();
    const {x,y,distance} = touchCenter(event);
    pinch = {distance:Math.max(distance,1),zoom,anchor:anchorAt(x,y)};
  }, {passive:false});
  viewport.addEventListener('touchmove', event => {
    if (!pinch || event.touches.length !== 2) return;
    event.preventDefault();
    const {x,y,distance} = touchCenter(event);
    changeZoom(pinch.zoom * distance / pinch.distance, x, y, pinch.anchor);
  }, {passive:false});
  for (const endEvent of ['touchend','touchcancel']) viewport.addEventListener(endEvent, () => {
    pinch = null;
  });

  let currentCourse = null;
  return {update(course) { currentCourse = course; setCourse(course); }};
}
